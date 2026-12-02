"""Credit-safe ElevenLabs TTS generator with word-level timestamps for Sketch Explainer videos.

Workflow (never spends credits unasked):
  1. Free inspection (read-only, no credits deducted):
       python elevenlabs_tts.py quota
       python elevenlabs_tts.py voices [--search TEXT]
       python elevenlabs_tts.py models
  2. Dry-run cost & chunk plan (read-only, no credits deducted):
       python elevenlabs_tts.py plan --project <dir> --script <file.txt> [--voice <name-or-id>] [--model <id>]
  3. Generate ONLY after explicit user confirmation:
       python elevenlabs_tts.py generate --project <dir> --approve

Outputs inside <project>/public/audio/:
  - voiceover.mp3        Stitched narration audio ready for Remotion
  - words.json           Word-level timestamps ({ durationSec, wordCount, words: [{ word, startSec, endSec }] })
  - elevenlabs_plan.json Cached plan metadata (chunks are cached by hash under .eleven_cache/)

API key lookup order:
  1. ELEVENLABS_API_KEY environment variable
  2. <project>/.env
  3. G:\\Code\\Slop Reels\\.env
  4. <skill_dir>/.env

Optional overrides in env / .env:
  ELEVENLABS_VOICE_ID   Override voice ID or name (default: TX3LPaxmHKxFdv7VOQHJ — Liam)
  ELEVENLABS_MODEL_ID   Override model ID (default: eleven_multilingual_v2)
"""

from __future__ import annotations

import argparse
import base64
import hashlib
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

import requests

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

API_BASE = "https://api.elevenlabs.io"
SAMPLE_RATE = 48000
DEFAULT_VOICE_ID = "TX3LPaxmHKxFdv7VOQHJ"
DEFAULT_VOICE_NAME = "Liam - Energetic, Social Media Creator"
DEFAULT_MODEL = "eleven_multilingual_v2"
DEFAULT_OUTPUT_FORMAT = "mp3_44100_128"
DEFAULT_MAX_CHARS = 2400
DEFAULT_GAP_MS = 220
DEFAULT_LEAD_IN_MS = 180
DEFAULT_TAIL_KEEP_MS = 100
HALF_PRICE_PREFIXES = ("eleven_flash", "eleven_turbo")
SKILL_DIR = Path(__file__).resolve().parent.parent
SLOP_REELS_ROOT = Path(r"G:\Code\Slop Reels")


# ---------------------------------------------------------------------------
# Environment & API helpers
# ---------------------------------------------------------------------------

def _parse_env_file(path: Path) -> dict[str, str]:
    values: dict[str, str] = {}
    if not path.is_file():
        return values
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        m = re.match(r"^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$", line)
        if not m:
            continue
        key, val = m.group(1), m.group(2).strip()
        if (val.startswith('"') and val.endswith('"')) or (
            val.startswith("'") and val.endswith("'")
        ):
            val = val[1:-1]
        values[key] = val
    return values


def load_env_value(key: str, project_dir: Path | None = None) -> str | None:
    if os.environ.get(key):
        return os.environ[key].strip()
    candidates: list[Path] = []
    if project_dir is not None:
        candidates.append(project_dir / ".env")
    candidates.extend([SLOP_REELS_ROOT / ".env", SKILL_DIR / ".env"])
    for env_path in candidates:
        val = _parse_env_file(env_path).get(key)
        if val:
            return val.strip()
    return None


def require_api_key(project_dir: Path | None = None) -> str:
    key = load_env_value("ELEVENLABS_API_KEY", project_dir)
    if not key:
        checked = []
        if project_dir is not None:
            checked.append(str(project_dir / ".env"))
        checked.extend([str(SLOP_REELS_ROOT / ".env"), str(SKILL_DIR / ".env")])
        sys.exit(
            "ELEVENLABS_API_KEY tidak ditemukan.\n"
            "Set environment variable ELEVENLABS_API_KEY atau tambahkan baris:\n"
            "  ELEVENLABS_API_KEY=your_key_here\n"
            f"di salah satu file .env berikut: {', '.join(checked)}"
        )
    return key


def api_request_with_headers(
    method: str,
    path: str,
    project_dir: Path | None = None,
    **kwargs: Any,
) -> tuple[Any, Any]:
    resp = requests.request(
        method,
        API_BASE + path,
        headers={"xi-api-key": require_api_key(project_dir)},
        timeout=180,
        **kwargs,
    )
    if resp.status_code >= 400:
        try:
            detail = resp.json().get("detail", resp.text)
        except ValueError:
            detail = resp.text
        sys.exit(f"ElevenLabs API error {resp.status_code} on {path}: {detail}")
    return resp.json(), resp.headers


def api_request(
    method: str,
    path: str,
    project_dir: Path | None = None,
    **kwargs: Any,
) -> Any:
    data, _ = api_request_with_headers(method, path, project_dir=project_dir, **kwargs)
    return data


def _to_int(val: Any) -> int | None:
    if val is None or isinstance(val, bool):
        return None
    try:
        return int(val)
    except (TypeError, ValueError):
        return None


def fetch_voices(project_dir: Path | None = None) -> list[dict[str, Any]]:
    return api_request("GET", "/v1/voices", project_dir=project_dir).get("voices", [])


def parse_subscription_info(sub: dict[str, Any]) -> dict[str, Any]:
    """Parse ElevenLabs subscription payload defensively without falsely returning 0 when unreported."""
    tier = str(sub.get("tier") or sub.get("status") or "unknown")
    limit = _to_int(sub.get("character_limit"))
    if limit is None:
        limit = _to_int(sub.get("credit_limit"))
    if limit is None:
        limit = _to_int(sub.get("credits_limit"))

    used = _to_int(sub.get("character_count"))
    if used is None:
        used = _to_int(sub.get("credits_used"))
    if used is None:
        used = _to_int(sub.get("credit_count"))

    explicit_left = _to_int(sub.get("remaining_credits"))
    if explicit_left is None:
        explicit_left = _to_int(sub.get("character_remaining"))
    if explicit_left is None:
        explicit_left = _to_int(sub.get("credits_remaining"))

    reset_unix = (
        _to_int(sub.get("next_character_count_reset_unix"))
        or _to_int(sub.get("next_reset_unix"))
        or 0
    )
    reset_date = (
        time.strftime("%Y-%m-%d", time.localtime(reset_unix)) if reset_unix else "unknown"
    )
    can_extend = bool(
        sub.get("can_extend_character_limit") or sub.get("allowed_to_extend_character_limit")
    )
    max_ext = sub.get("max_credit_limit_extension")
    if max_ext is None:
        max_ext = sub.get("max_character_limit_extension")
    has_overage = (
        can_extend
        or (isinstance(max_ext, str) and max_ext.lower() == "unlimited")
        or ((_to_int(max_ext) or 0) > 0)
    )

    if limit is not None and limit > 0:
        used_val = used or 0
        left = explicit_left if explicit_left is not None else max(0, limit - used_val)
        status = "ok"
    elif explicit_left is not None:
        used_val = used
        left = max(0, explicit_left)
        status = "ok_remaining_only"
    elif has_overage:
        used_val = used or 0
        left = None
        status = "overage_only"
    else:
        used_val = used
        left = None
        status = "unreported"

    return {
        "status": status,
        "tier": tier,
        "used": used_val,
        "limit": limit,
        "left": left,
        "reset_date": reset_date,
        "raw": sub,
        "error": None,
    }


def fetch_subscription_info(project_dir: Path | None = None) -> dict[str, Any]:
    """Fetch subscription/credit info with /v1/user fallback; never crashes on scoped keys."""
    first_error: str | None = None
    try:
        sub = api_request("GET", "/v1/user/subscription", project_dir=project_dir)
        if isinstance(sub, dict):
            return parse_subscription_info(sub)
    except (SystemExit, requests.RequestException) as exc:
        first_error = str(exc)

    try:
        user = api_request("GET", "/v1/user", project_dir=project_dir)
        if isinstance(user, dict) and isinstance(user.get("subscription"), dict):
            return parse_subscription_info(user["subscription"])
    except (SystemExit, requests.RequestException) as exc:
        if not first_error:
            first_error = str(exc)

    return {
        "status": "unavailable",
        "tier": "unknown",
        "used": None,
        "limit": None,
        "left": None,
        "reset_date": "unknown",
        "raw": None,
        "error": first_error or "Unknown subscription error",
    }


def format_credit_summary(info: dict[str, Any]) -> str:
    status = info.get("status")
    tier = info.get("tier", "unknown")
    reset = info.get("reset_date", "unknown")
    if status == "ok":
        return (
            f"{info['left']:,} / {info['limit']:,} credits remaining "
            f"({info['used']:,} used, plan: {tier}, resets {reset})"
        )
    if status == "ok_remaining_only":
        return f"{info['left']:,} credits remaining (plan: {tier}, resets {reset})"
    if status == "overage_only":
        return (
            f"Usage-based / overage billing active "
            f"({info['used']:,} credits used, plan: {tier}, resets {reset})"
        )
    if status == "unreported":
        used_str = f"{info['used']:,}" if info.get("used") is not None else "unknown"
        return (
            f"Not reported by API (character_limit=0, used: {used_str}, plan: {tier})"
        )
    err = str(info.get("error") or "unknown error")
    low = err.lower()
    if "missing_permissions" in low or "user_read" in low or "error 401" in low or "error 403" in low:
        return (
            "Unavailable — API key lacks user_read permission "
            "(TTS generation can still work; enable User -> Read on your ElevenLabs API key to show live credits)"
        )
    return f"Unavailable ({err})"


def fetch_subscription(project_dir: Path | None = None) -> tuple[dict[str, Any], int, str]:
    info = fetch_subscription_info(project_dir)
    if info["status"] == "unavailable":
        sys.exit(str(info["error"]))
    left = info["left"] if info["left"] is not None else 0
    return info["raw"] or {}, left, info["reset_date"]


def resolve_voice(query: str | None, project_dir: Path | None = None) -> tuple[str, str]:
    chosen = (
        query
        or load_env_value("ELEVENLABS_VOICE_ID", project_dir)
        or DEFAULT_VOICE_ID
    ).strip()
    try:
        voices = fetch_voices(project_dir)
    except SystemExit:
        # Keys scoped to TTS-only without voices_read can still use raw voice IDs
        if re.fullmatch(r"[A-Za-z0-9]{15,32}", chosen):
            return chosen, chosen
        raise

    exact_id = [v for v in voices if v.get("voice_id") == chosen]
    exact_name = [v for v in voices if v.get("name", "").lower() == chosen.lower()]
    partial = [v for v in voices if chosen.lower() in v.get("name", "").lower()]
    hits = exact_id or exact_name or partial
    if len(hits) == 0 and re.fullmatch(r"[A-Za-z0-9]{15,32}", chosen):
        # Voice ID may exist in shared/library voices outside /v1/voices list
        return chosen, chosen
    if len(hits) != 1:
        sample = ", ".join(f'{v["name"]} ({v["voice_id"]})' for v in (hits or voices)[:12])
        reason = "Tidak ada voice cocok" if not hits else "Lebih dari satu voice cocok"
        sys.exit(f'{reason} untuk "{chosen}". Kandidat: {sample}')
    return hits[0]["voice_id"], hits[0]["name"]


_MODEL_RATES: dict[str, float] = {}


def estimate_credits(model_id: str, chars: int, project_dir: Path | None = None) -> float:
    if model_id not in _MODEL_RATES:
        rate: float | None = None
        try:
            models = api_request("GET", "/v1/models", project_dir=project_dir)
            for m in models:
                if m.get("model_id") == model_id:
                    mr = m.get("model_rates") or {}
                    if mr:
                        rate = float(mr.get("character_cost_multiplier", 1.0)) * float(
                            mr.get("cost_discount_multiplier", 1.0)
                        )
                    break
        except SystemExit:
            rate = None
        if rate is None:
            rate = 0.5 if model_id.startswith(HALF_PRICE_PREFIXES) else 1.0
        _MODEL_RATES[model_id] = rate
    return chars * _MODEL_RATES[model_id]


# ---------------------------------------------------------------------------
# Text chunking & caching
# ---------------------------------------------------------------------------

def normalize_script_text(text: str) -> str:
    lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in text.replace("\r\n", "\n").splitlines()]
    paragraphs: list[str] = []
    buf: list[str] = []
    for ln in lines:
        if not ln:
            if buf:
                paragraphs.append(" ".join(buf))
                buf = []
        else:
            buf.append(ln)
    if buf:
        paragraphs.append(" ".join(buf))
    return "\n\n".join(paragraphs).strip()


def split_into_chunks(text: str, max_chars: int = DEFAULT_MAX_CHARS) -> list[str]:
    """Split script cleanly along paragraph/sentence boundaries for both Shorts and Long videos."""
    cleaned = normalize_script_text(text)
    if not cleaned:
        return []
    paragraphs = [p.strip() for p in cleaned.split("\n\n") if p.strip()]
    chunks: list[str] = []
    current = ""

    def flush() -> None:
        nonlocal current
        if current.strip():
            chunks.append(current.strip())
            current = ""

    for para in paragraphs:
        if len(para) <= max_chars:
            candidate = f"{current}\n\n{para}" if current else para
            if len(candidate) <= max_chars:
                current = candidate
            else:
                flush()
                current = para
            continue

        # Paragraph longer than max_chars -> split by sentences
        flush()
        sentences = re.split(r"(?<=[.!?])\s+", para)
        for sent in sentences:
            sent = sent.strip()
            if not sent:
                continue
            if len(sent) <= max_chars:
                candidate = f"{current} {sent}" if current else sent
                if len(candidate) <= max_chars:
                    current = candidate
                else:
                    flush()
                    current = sent
            else:
                # Ultra-long sentence -> split by words
                flush()
                words = sent.split()
                for w in words:
                    candidate = f"{current} {w}" if current else w
                    if len(candidate) <= max_chars:
                        current = candidate
                    else:
                        flush()
                        current = w
        flush()

    flush()
    return chunks


def stable_hash(obj: Any) -> str:
    payload = json.dumps(obj, sort_keys=True, ensure_ascii=False).encode("utf-8")
    return hashlib.sha256(payload).hexdigest()[:12]


def chunk_cache_key(plan: dict[str, Any], chunk: dict[str, Any]) -> str:
    return stable_hash(
        [
            plan["voice_id"],
            plan["model_id"],
            plan.get("voice_settings"),
            plan.get("seed"),
            plan.get("language_code"),
            plan["output_format"],
            chunk["text"],
            chunk.get("take", 1),
        ]
    )


def audio_dir_for(project_dir: Path) -> Path:
    return project_dir / "public" / "audio"


def plan_path_for(project_dir: Path) -> Path:
    return audio_dir_for(project_dir) / "elevenlabs_plan.json"


def cache_dir_for(project_dir: Path) -> Path:
    return audio_dir_for(project_dir) / ".eleven_cache"


def is_chunk_cached(project_dir: Path, chunk: dict[str, Any], key: str) -> bool:
    cdir = cache_dir_for(project_dir)
    stem = f"c{chunk['index']:03d}_{key}"
    return (cdir / f"{stem}.json").is_file() and (cdir / f"{stem}.mp3").is_file()


def compute_plan_hash(plan: dict[str, Any]) -> str:
    clean = {k: v for k, v in plan.items() if k not in ("plan_hash", "created_at")}
    return stable_hash(clean)


# ---------------------------------------------------------------------------
# Audio stitching & word alignment
# ---------------------------------------------------------------------------

def decode_to_pcm(audio_bytes: bytes) -> bytes:
    proc = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            "pipe:0",
            "-ar",
            str(SAMPLE_RATE),
            "-ac",
            "1",
            "-f",
            "s16le",
            "pipe:1",
        ],
        input=audio_bytes,
        capture_output=True,
        check=True,
    )
    return proc.stdout


def trim_trailing_silence(
    pcm: bytes,
    keep_ms: int = DEFAULT_TAIL_KEEP_MS,
    floor_db: float = -45.0,
) -> bytes:
    samples = memoryview(pcm).cast("h")
    if len(samples) == 0:
        return pcm
    threshold = int(32768 * (10 ** (floor_db / 20.0)))
    last = len(samples) - 1
    while last > 0 and abs(samples[last]) < threshold:
        last -= 1
    end_idx = min(len(samples), last + 1 + int(SAMPLE_RATE * keep_ms / 1000))
    return pcm[: end_idx * 2]


def encode_pcm_to_mp3(pcm: bytes, out_path: Path) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-f",
            "s16le",
            "-ar",
            str(SAMPLE_RATE),
            "-ac",
            "1",
            "-i",
            "pipe:0",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "192k",
            str(out_path),
        ],
        input=pcm,
        capture_output=True,
        check=True,
    )


def words_from_alignment(
    chunk_text: str,
    alignment: dict[str, Any],
    offset_sec: float,
) -> list[dict[str, Any]]:
    chars: list[str] = alignment.get("characters") or []
    starts: list[float] = alignment.get("character_start_times_seconds") or []
    ends: list[float] = alignment.get("character_end_times_seconds") or []
    if not chars or len(chars) != len(starts) or len(chars) != len(ends):
        return [{"word": w, "startSec": None, "endSec": None} for w in chunk_text.split()]

    joined = "".join(chars)
    char_index_by_pos: list[int] = []
    for i, ch in enumerate(chars):
        char_index_by_pos.extend([i] * len(ch))

    out: list[dict[str, Any]] = []
    cursor = 0
    for token in chunk_text.split():
        pos = joined.find(token, cursor)
        token_len = len(token)
        if pos < 0:
            core = re.sub(r"^\W+|\W+$", "", token)
            pos = joined.find(core, cursor) if core else -1
            token_len = len(core)
        if pos < 0 or token_len == 0 or (pos + token_len - 1) >= len(char_index_by_pos):
            out.append({"word": token, "startSec": None, "endSec": None})
            continue
        i0 = char_index_by_pos[pos]
        i1 = char_index_by_pos[pos + token_len - 1]
        while i1 > i0 and not chars[i1].isalnum():
            i1 -= 1
        out.append(
            {
                "word": token,
                "startSec": round(float(starts[i0]) + offset_sec, 3),
                "endSec": round(float(ends[i1]) + offset_sec, 3),
            }
        )
        cursor = pos + token_len
    return out


def interpolate_missing_words(words: list[dict[str, Any]], total_duration_sec: float) -> int:
    guessed = 0
    i = 0
    n = len(words)
    while i < n:
        if words[i]["startSec"] is not None:
            i += 1
            continue
        j = i
        while j < n and words[j]["startSec"] is None:
            j += 1
        t0 = float(words[i - 1]["endSec"]) if i > 0 and words[i - 1]["endSec"] is not None else 0.0
        t1 = (
            float(words[j]["startSec"])
            if j < n and words[j]["startSec"] is not None
            else total_duration_sec
        )
        span = max(0.05, t1 - t0)
        step = span / (j - i)
        for k in range(i, j):
            words[k]["startSec"] = round(t0 + (k - i) * step, 3)
            words[k]["endSec"] = round(t0 + (k - i + 1) * step, 3)
            words[k]["interpolated"] = True
            guessed += 1
        i = j
    return guessed


# ---------------------------------------------------------------------------
# Subcommands
# ---------------------------------------------------------------------------

def cmd_quota(args: argparse.Namespace) -> None:
    project_dir = Path(args.project).resolve() if args.project else None
    info = fetch_subscription_info(project_dir)
    if info["status"] == "unavailable":
        sys.exit(f"Account credits: {format_credit_summary(info)}")
    print(f"Account credits: {format_credit_summary(info)}")


def cmd_voices(args: argparse.Namespace) -> None:
    project_dir = Path(args.project).resolve() if args.project else None
    voices = fetch_voices(project_dir)
    if args.search:
        q = args.search.lower()
        voices = [
            v
            for v in voices
            if q
            in json.dumps([v.get("name"), v.get("labels"), v.get("description")]).lower()
        ]
    voices.sort(
        key=lambda v: (v.get("category") != "cloned", v.get("category") or "", v.get("name") or "")
    )
    for v in voices:
        lb = v.get("labels") or {}
        tags = ", ".join(
            str(x)
            for x in (
                lb.get("gender"),
                lb.get("age"),
                lb.get("accent"),
                lb.get("language"),
                lb.get("use_case"),
            )
            if x
        )
        print(f'{v.get("name", "")[:30]:30}  {v.get("voice_id", "")}  {v.get("category", ""):12}  {tags}')
    print(f"Total: {len(voices)} voices")


def format_model_row(m: dict[str, Any]) -> str:
    mid = m.get("model_id", "")
    name = m.get("name", "")
    mr = m.get("model_rates") or {}
    if mr:
        mult = float(mr.get("character_cost_multiplier", 1.0)) * float(
            mr.get("cost_discount_multiplier", 1.0)
        )
    else:
        mult = 0.5 if mid.startswith(HALF_PRICE_PREFIXES) else 1.0
    rate_str = f"{mult:g}x cr/ch"
    langs = ", ".join(l.get("name", "") for l in (m.get("languages") or [])[:8])
    extra = max(0, len(m.get("languages") or []) - 8)
    suffix = f" (+{extra} more)" if extra else ""
    return f"{mid:28}  [{rate_str:10}]  {name}\n{'':28}  Languages: {langs}{suffix}"


def cmd_models(args: argparse.Namespace) -> None:
    project_dir = Path(args.project).resolve() if args.project else None
    credit_info = fetch_subscription_info(project_dir)
    print(f"Account credits: {format_credit_summary(credit_info)}")
    print(f"Default voice  : {DEFAULT_VOICE_NAME} ({DEFAULT_VOICE_ID})\n")
    models = api_request("GET", "/v1/models", project_dir=project_dir)
    tts_models = [m for m in models if m.get("can_do_text_to_speech")]
    for m in tts_models:
        print(format_model_row(m))
    print(f"Total: {len(tts_models)} TTS models")


def cmd_plan(args: argparse.Namespace) -> None:
    project_dir = Path(args.project).resolve()
    if args.script:
        raw_text = Path(args.script).read_text(encoding="utf-8")
    elif args.text:
        raw_text = args.text
    else:
        sys.exit("Berikan --script <file> atau --text \"...\" untuk membuat plan.")

    chunks_text = split_into_chunks(raw_text, max_chars=args.max_chars)
    if not chunks_text:
        sys.exit("Teks script kosong setelah dibersihkan.")

    p_path = plan_path_for(project_dir)
    old_plan = json.loads(p_path.read_text(encoding="utf-8")) if p_path.is_file() else {}

    if args.offline_dry_run:
        voice_id = args.voice or old_plan.get("voice_id") or DEFAULT_VOICE_ID
        voice_name = (
            DEFAULT_VOICE_NAME
            if voice_id == DEFAULT_VOICE_ID
            else old_plan.get("voice_name", voice_id)
            if voice_id == old_plan.get("voice_id")
            else voice_id
        )
    elif args.voice:
        voice_id, voice_name = resolve_voice(args.voice, project_dir)
    elif old_plan.get("voice_id"):
        voice_id, voice_name = old_plan["voice_id"], old_plan.get("voice_name", old_plan["voice_id"])
    else:
        voice_id, voice_name = resolve_voice(None, project_dir)

    model_id = (
        args.model
        or old_plan.get("model_id")
        or load_env_value("ELEVENLABS_MODEL_ID", project_dir)
        or DEFAULT_MODEL
    )

    voice_settings: dict[str, float] = dict(old_plan.get("voice_settings") or {})
    for key, val in (
        ("stability", args.stability),
        ("similarity_boost", args.similarity),
        ("style", args.style),
        ("speed", args.speed),
    ):
        if val is not None:
            voice_settings[key] = val

    redo_indices = (
        {int(x.strip()) for x in args.redo.split(",") if x.strip()} if args.redo else set()
    )
    old_chunks_by_idx = {c["index"]: c for c in old_plan.get("chunks", [])}

    chunks: list[dict[str, Any]] = []
    for idx, txt in enumerate(chunks_text, 1):
        prev = old_chunks_by_idx.get(idx, {})
        prev_take = int(prev.get("take", 1)) if prev.get("text") == txt else 1
        chunks.append(
            {
                "index": idx,
                "text": txt,
                "chars": len(txt),
                "gap_after_ms": args.gap_ms,
                "take": prev_take + (1 if idx in redo_indices else 0),
            }
        )

    plan: dict[str, Any] = {
        "voice_id": voice_id,
        "voice_name": voice_name,
        "model_id": model_id,
        "output_format": DEFAULT_OUTPUT_FORMAT,
        "seed": args.seed if args.seed is not None else old_plan.get("seed", 1234),
        "lead_in_ms": DEFAULT_LEAD_IN_MS,
        "tail_keep_ms": DEFAULT_TAIL_KEEP_MS,
        "chunks": chunks,
    }
    if voice_settings:
        plan["voice_settings"] = voice_settings
    lang = args.lang if args.lang is not None else old_plan.get("language_code")
    if lang:
        plan["language_code"] = lang

    plan["plan_hash"] = compute_plan_hash(plan)
    plan["created_at"] = time.strftime("%Y-%m-%d %H:%M:%S")

    p_path.parent.mkdir(parents=True, exist_ok=True)
    p_path.write_text(json.dumps(plan, ensure_ascii=False, indent=2), encoding="utf-8")

    pending = [c for c in chunks if not is_chunk_cached(project_dir, c, chunk_cache_key(plan, c))]
    billable_chars = sum(c["chars"] for c in pending)
    total_chars = sum(c["chars"] for c in chunks)
    if args.offline_dry_run:
        rate = 0.5 if model_id.startswith(HALF_PRICE_PREFIXES) else 1.0
        est_credits = billable_chars * rate
        total_est_credits = total_chars * rate
    else:
        est_credits = estimate_credits(model_id, billable_chars, project_dir)
        total_est_credits = estimate_credits(model_id, total_chars, project_dir)

    print(f"PLAN SAVED -> {p_path}")
    print(f"Plan hash  : {plan['plan_hash']}")
    print(f"Voice      : {voice_name} ({voice_id})")
    print(f"Model      : {model_id}")
    print(f"Settings   : {json.dumps(voice_settings) if voice_settings else '(voice default)'}")
    print(f"Chunks     : {len(chunks)} total ({len(pending)} NEW, {len(chunks) - len(pending)} cached)")
    for c in chunks:
        status = "NEW   " if c in pending else "CACHED"
        preview = c["text"].replace("\n", " ")[:72]
        print(f"  [{status}] #{c['index']:02d} ({c['chars']:4d} chars) {preview}...")
    print(f"\nTotal script chars : {total_chars:,}  (~{total_est_credits:,.0f} credits full script)")
    if billable_chars > 0:
        print(f"Billable chars     : {billable_chars:,}  (~{est_credits:,.0f} credits to generate)")
    else:
        print("Billable chars     : 0  (all chunks already cached; no new TTS call needed)")

    if not args.offline_dry_run:
        credit_info = fetch_subscription_info(project_dir)
        print(f"Account credits    : {format_credit_summary(credit_info)}")
        left = credit_info.get("left")
        if left is not None and billable_chars > 0:
            est_remaining = left - round(est_credits)
            print(f"Est. after run     : ~{max(0, est_remaining):,} credits remaining")
            if est_credits > left:
                print(
                    f"[WARNING] Estimated cost (~{est_credits:,.0f} credits) "
                    f"exceeds remaining account credits ({left:,})!"
                )

    print(
        "\nDRY-RUN ONLY — audio not generated yet; no credits deducted.\n"
        "Ask user to confirm, then run:\n"
        f'  python "{Path(__file__).resolve()}" generate --project "{project_dir}" '
        f'--approve --plan-hash {plan["plan_hash"]}'
    )


def cmd_generate(args: argparse.Namespace) -> None:
    if not args.approve:
        sys.exit(
            "Dibatalkan: flag --approve wajib diberikan SETELAH user menyetujui estimasi kredit dari 'plan'."
        )

    project_dir = Path(args.project).resolve()
    p_path = plan_path_for(project_dir)
    if not p_path.is_file():
        sys.exit(f"Plan tidak ditemukan di {p_path}. Jalankan 'plan' terlebih dahulu.")

    plan = json.loads(p_path.read_text(encoding="utf-8"))
    actual_hash = compute_plan_hash(plan)
    if args.plan_hash and args.plan_hash != actual_hash:
        sys.exit(
            f"Plan hash tidak cocok (expected {args.plan_hash}, actual {actual_hash}). "
            "Jalankan 'plan' ulang dan konfirmasi ke user sebelum generate."
        )

    cdir = cache_dir_for(project_dir)
    cdir.mkdir(parents=True, exist_ok=True)
    chunks: list[dict[str, Any]] = plan["chunks"]
    generated_chunks = 0
    actual_billed_credits = 0
    has_billed_header = False

    for i, chunk in enumerate(chunks):
        key = chunk_cache_key(plan, chunk)
        if is_chunk_cached(project_dir, chunk, key):
            print(f"Chunk #{chunk['index']:02d}: using cached audio")
            continue

        body: dict[str, Any] = {
            "text": chunk["text"],
            "model_id": plan["model_id"],
            "seed": plan.get("seed", 1234),
        }
        if plan.get("voice_settings"):
            body["voice_settings"] = plan["voice_settings"]
        if plan.get("language_code"):
            body["language_code"] = plan["language_code"]
        if i > 0:
            body["previous_text"] = chunks[i - 1]["text"][-400:]
        if i + 1 < len(chunks):
            body["next_text"] = chunks[i + 1]["text"][:400]

        print(f"Chunk #{chunk['index']:02d}: generating {chunk['chars']} chars via ElevenLabs...", flush=True)
        res, headers = api_request_with_headers(
            "POST",
            f'/v1/text-to-speech/{plan["voice_id"]}/with-timestamps',
            project_dir=project_dir,
            params={"output_format": plan["output_format"]},
            json=body,
        )
        generated_chunks += 1
        cost_hdr = _to_int(headers.get("character-cost") if headers else None)
        if cost_hdr is not None:
            actual_billed_credits += cost_hdr
            has_billed_header = True
            print(f"Chunk #{chunk['index']:02d}: generated (billed: {cost_hdr:,} credits)", flush=True)
        stem = cdir / f"c{chunk['index']:03d}_{key}"
        stem.with_suffix(".mp3").write_bytes(base64.b64decode(res["audio_base64"]))
        stem.with_suffix(".json").write_text(
            json.dumps(
                {"text": chunk["text"], "alignment": res.get("alignment") or {}},
                ensure_ascii=False,
            ),
            encoding="utf-8",
        )

    # Stitch cached chunks + compute unified word timestamps
    lead_in_ms = int(plan.get("lead_in_ms", DEFAULT_LEAD_IN_MS))
    tail_keep_ms = int(plan.get("tail_keep_ms", DEFAULT_TAIL_KEEP_MS))
    pcm = bytearray(b"\x00\x00" * int(SAMPLE_RATE * lead_in_ms / 1000))
    all_words: list[dict[str, Any]] = []

    for idx, chunk in enumerate(chunks):
        key = chunk_cache_key(plan, chunk)
        stem = cdir / f"c{chunk['index']:03d}_{key}"
        raw_audio = stem.with_suffix(".mp3").read_bytes()
        alignment = json.loads(stem.with_suffix(".json").read_text(encoding="utf-8")).get(
            "alignment", {}
        )
        offset_sec = len(pcm) / 2.0 / SAMPLE_RATE
        chunk_words = words_from_alignment(chunk["text"], alignment, offset_sec)
        decoded = trim_trailing_silence(decode_to_pcm(raw_audio), keep_ms=tail_keep_ms)
        pcm.extend(decoded)
        chunk_end_sec = round(len(pcm) / 2.0 / SAMPLE_RATE, 3)

        for w in chunk_words:
            if w["endSec"] is not None:
                w["endSec"] = min(w["endSec"], chunk_end_sec)
            if w["startSec"] is not None:
                cap = w["endSec"] if w["endSec"] is not None else chunk_end_sec
                w["startSec"] = min(w["startSec"], cap)
        all_words.extend(chunk_words)

        if idx + 1 < len(chunks):
            gap_ms = int(chunk.get("gap_after_ms", DEFAULT_GAP_MS))
            pcm.extend(b"\x00\x00" * int(SAMPLE_RATE * gap_ms / 1000))

    total_duration_sec = round(len(pcm) / 2.0 / SAMPLE_RATE, 3)
    guessed = interpolate_missing_words(all_words, total_duration_sec)

    out_audio = (
        Path(args.out_audio).resolve()
        if args.out_audio
        else audio_dir_for(project_dir) / "voiceover.mp3"
    )
    out_words = (
        Path(args.out_words).resolve()
        if args.out_words
        else audio_dir_for(project_dir) / "words.json"
    )
    encode_pcm_to_mp3(bytes(pcm), out_audio)
    out_words.parent.mkdir(parents=True, exist_ok=True)
    out_words.write_text(
        json.dumps(
            {
                "durationSec": total_duration_sec,
                "wordCount": len(all_words),
                "voiceId": plan["voice_id"],
                "voiceName": plan["voice_name"],
                "modelId": plan["model_id"],
                "words": all_words,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    print(f"DONE audio : {out_audio} ({total_duration_sec:.2f}s)")
    print(f"DONE words : {out_words} ({len(all_words)} words, {guessed} interpolated)")
    if generated_chunks > 0 and has_billed_header:
        print(f"Credits billed : {actual_billed_credits:,} credits")
    credit_info = fetch_subscription_info(project_dir)
    print(f"Account credits: {format_credit_summary(credit_info)}")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Credit-safe ElevenLabs TTS + word-timestamp generator for Sketch Explainer videos."
    )
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_quota = sub.add_parser("quota", help="Check ElevenLabs subscription quota (free)")
    p_quota.add_argument("--project", help="Optional project directory for local .env lookup")

    p_voices = sub.add_parser("voices", help="List available ElevenLabs voices (free)")
    p_voices.add_argument("--search", help="Filter voices by name, accent, or tag")
    p_voices.add_argument("--project", help="Optional project directory for local .env lookup")

    p_models = sub.add_parser("models", help="List ElevenLabs TTS models (free)")
    p_models.add_argument("--project", help="Optional project directory for local .env lookup")

    p_plan = sub.add_parser(
        "plan",
        help="Dry-run: split script, estimate characters & credits, save plan (no credits deducted)",
    )
    p_plan.add_argument("--project", default=".", help="Target Remotion project directory")
    p_plan.add_argument("--script", help="Path to UTF-8 text/markdown narration script file")
    p_plan.add_argument("--text", help="Inline narration script text")
    p_plan.add_argument(
        "--voice",
        help=f"ElevenLabs voice name or voice_id (default: {DEFAULT_VOICE_ID} — Liam)",
    )
    p_plan.add_argument("--model", help=f"ElevenLabs model_id (default: {DEFAULT_MODEL})")
    p_plan.add_argument("--stability", type=float)
    p_plan.add_argument("--similarity", type=float)
    p_plan.add_argument("--style", type=float)
    p_plan.add_argument("--speed", type=float)
    p_plan.add_argument("--seed", type=int)
    p_plan.add_argument("--lang", help="Optional ISO 639-1 language code")
    p_plan.add_argument("--gap-ms", type=int, default=DEFAULT_GAP_MS)
    p_plan.add_argument("--max-chars", type=int, default=DEFAULT_MAX_CHARS)
    p_plan.add_argument("--redo", help="Comma-separated 1-based chunk indices to regenerate")
    p_plan.add_argument(
        "--offline-dry-run",
        action="store_true",
        help="Run local chunking & plan file test without calling ElevenLabs API",
    )

    p_gen = sub.add_parser(
        "generate",
        help="Generate approved plan via ElevenLabs /with-timestamps and stitch voiceover.mp3 + words.json",
    )
    p_gen.add_argument("--project", default=".", help="Target Remotion project directory")
    p_gen.add_argument(
        "--approve",
        action="store_true",
        help="Required confirmation flag (only pass after user approves plan cost)",
    )
    p_gen.add_argument("--plan-hash", help="Optional plan_hash lock from the plan output")
    p_gen.add_argument("--out-audio", help="Custom output MP3 path (default: public/audio/voiceover.mp3)")
    p_gen.add_argument("--out-words", help="Custom output JSON path (default: public/audio/words.json)")

    return parser


def main() -> None:
    args = build_parser().parse_args()
    handlers = {
        "quota": cmd_quota,
        "voices": cmd_voices,
        "models": cmd_models,
        "plan": cmd_plan,
        "generate": cmd_generate,
    }
    handlers[args.cmd](args)


if __name__ == "__main__":
    main()
