---
name: creating-sketch-explainer-reels
description: >-
  Use when the user invokes /creating-sketch-explainer-reels or asks to create a new
  2D hand-drawn graph-paper explainer video (vertical 9:16 Reels/Shorts/TikTok or
  horizontal 16:9 YouTube long video), including prompts like "bikinin video reel/long
  baru", "buatkan short/video tentang [topik]", or TEK101-style sketch explainers.
---

# Creating Sketch Explainer Videos (9:16 & 16:9)

## Overview

Produce `30fps` 2D hand-drawn graph-paper explainer videos in either **vertical `9:16` (`1080×1920`, Reels/Shorts/TikTok)** or **horizontal `16:9` (`1920×1080`, YouTube Long Video)** by scaffolding from the bundled Remotion template (`./assets/template` inside this skill) and syncing scenes, captions, BGM, and SFX to a voice-over generated via ElevenLabs API or supplied by the user.

## When to Use

- User invokes `/creating-sketch-explainer-reels` (even with no extra prompt text)
- User asks `"bikinin video reel/short/long baru..."` or requests a TEK101 / Silicon Scribbles style 2D graph-paper explainer video
- Adding or customizing scenes in an existing sketch explainer Remotion project (`Vid <N>`, `Long <N>`)

**Do not use** for live-action edits, AI-generated video pipelines (`rea-video` + `capsule-cinema`), or dark-mode 3D/cyberpunk promos.

## Required Intake Gate (STOP Before Building)

**Before scaffolding, calling ElevenLabs, or writing Remotion code, confirm ALL FOUR intake items:**
1. **Topik video** *(otomatis dianggap terpenuhi jika user sudah mengirim script narasi lengkap)*
2. **Script narasi lengkap** — sudah ada dari user (paste teks / path file) **ATAU** user minta dibuatkan draft dulu dari topiknya
3. **Format video**: **Reels / Shorts (`9:16`, `1080×1920`)** OR **Long Video (`16:9`, `1920×1080`)**
4. **Sumber voice-over**: **Generate pakai ElevenLabs API** OR **kirim/pakai file voice-over sendiri** (`.mp3` / `.wav`)

**Condition 1 — Missing intake items (including bare `/creating-sketch-explainer-reels`):**
- **STOP immediately.** Do NOT scaffold files, do NOT invent a script unasked, do NOT assume `9:16` or `16:9`, and do NOT assume ElevenLabs or uploaded audio.
- Reply concisely in the user's language (**use concise Indonesian by default** on a bare `/creating-sketch-explainer-reels` invocation).
- If some inputs were already provided (e.g., user already pasted a full script), briefly acknowledge them (do NOT re-ask the topic if a full script is already given) and ask **only for the missing item(s)**. On a bare `/creating-sketch-explainer-reels`, ask all 4 items using this exact checklist:
  1. **Topik video** — mau bahas topik apa?
  2. **Script narasi** — sudah punya scriptnya (paste langsung / kirim path file), atau mau dibantu buatin draft dulu dari topiknya?
  3. **Format video** — mau bikin **Reels / Shorts (`9:16`)** atau **Long Video (`16:9`)**? *(Untuk `16:9`, caption pill otomatis di bawah seperti subtitle YouTube — beri tahu juga kalau mau tanpa caption.)*
  4. **Voice-over** — mau **generate pakai ElevenLabs** atau **kirim file voice-over sendiri** (`.mp3` / `.wav`)?
  *(Opsional: beri tahu jika ingin ganti folder tujuan atau backsound bawaan; default otomatis `G:\Code\Slop Reels\Vid <N>` untuk 9:16 dan `G:\Code\Slop Reels\Long <N>` untuk 16:9.)*
- **Wait for the user's reply** before proceeding.

**Condition 2 — User has no script yet and asks you to draft one from the topic (Script ACC Gate):**
- Make sure **topik** and **format (`9:16` vs `16:9`)** are known first (pacing: `9:16` Reels ~45–60s / ~95–130 spoken words; `16:9` Long Video follows user's requested target duration, or ask target duration/language if unclear).
- Write a clean, conversational, fact-checked draft voice-over script (include estimated duration & word count) and present it to the user.
- **STOP AND WAIT FOR EXPLICIT SCRIPT APPROVAL (ACC)** before presenting the Storyboard, scaffolding the Remotion project, calling ElevenLabs (`models`/`plan`/`generate`), or writing scene code. Never run ElevenLabs or build scenes from an unapproved draft.

**Additional audio check:** If the user chose **"kirim file voice-over sendiri"** but has not yet attached/specified the `.mp3` / `.wav` path, ask for the audio file and wait before entering the Production Recipe (you may still draft the storyboard for confirmation if the script is already final).

## Storyboard Gate — Fast Big-Stage HTML/SVG Sketch (STOP & Confirm Until Fix)

**Once the final script (provided or ACC'd), format (`9:16` or `16:9`), and voice-over source are confirmed, DO NOT scaffold files, write Remotion code, run `remotion still`, or spend ElevenLabs credits yet.**

1. **Create a Fast, Simple HTML/SVG Sketch Storyboard directly in 1 step** (do **NOT** spawn a separate subagent — keep it fast ~15–25s, simple bold shapes/labels on `#eee8dd` graph paper, NO intricate multi-minute SVG artwork and NO Remotion rendering):
   - Follow the storytelling & pacing rules in [agents/storyboard-artist.md](./agents/storyboard-artist.md) (100% verbatim script coverage, zero consecutive scene-type repetition, specific GPU/CPU models from [references/scene-catalog.md](./references/scene-catalog.md), clean graph paper without brown shelf line, no stickman in outro; if user already supplied an audio file, you may run a quick read-only `ffprobe` for total duration).
   - **Layout size rule (NEVER tiny thumbnails):** Use the **Big Split-Stage Viewer** (`220×390px` main canvas for `9:16` side-by-side with the clickable scene list & details, or `520×292px` main canvas for `16:9`, with `◀ Prev` / `Next ▶` buttons, keyboard `←/→`, and `Safe Zone` toggle) so every sketch is large and crystal-clear to inspect inside chat!
   - **Fastest execution path:** Write `<artifact_dir>/storyboard.html` directly in **1 `write_file` call** with `ArtifactMetadata: { UserFacing: true, RequestFeedback: false }` (using simple `<rect>`, `<text>`, `<path>`, `<circle>` sketch blocks per scene — or run `python "...\scripts\render_storyboard.py" --input "<scratch>/storyboard.json" --output ... --mode inline` if you prefer auto-drawing the 7 built-in scenes). Embed inline via `<agent-embed src="file:///<artifact_dir>/storyboard.html"></agent-embed>` plus a compact Markdown summary table.
2. **STOP and ask the user explicitly:** apakah sketsa storyboard `v<N>` ini sudah **fix** untuk dipakai, atau ada scene/visual/teks yang ingin direvisi dulu?
3. **Fast revision loop:** On any revision feedback, update `storyboard.html` directly (`v2`, `v3`, ...) in 1 edit/write call, re-present the updated board, and **STOP again** until the user explicitly confirms **fix / ACC / lanjut**.
4. **Only proceed to Production Recipe below after explicit Storyboard confirmation.**

## Production Recipe

Follow these steps in order once the **Storyboard is confirmed fix**:

### 1. Scaffold from the bundled template (never build from scratch)
- Default target folder if unspecified:
  - `9:16` Reels / Shorts → next available `G:\Code\Slop Reels\Vid <N>` (e.g. `Vid 16`)
  - `16:9` Long Video → next available `G:\Code\Slop Reels\Long <N>` (e.g. `Long 1`, `Long 2`)
- Run `scaffold_video.ps1` with `-Format`:
  ```powershell
  powershell -File "C:\Users\eq\.gemini\config\skills\creating-sketch-explainer-reels\scripts\scaffold_video.ps1" -TargetDir "<target-project-dir>" -Format "9:16"
  ```
  Pass `-Format "16:9"` for Long Videos (and add `-NoCaptions` if the user wants 16:9 without burned-in captions).
- **Do NOT run `npm install` inside `<target-project-dir>`** — projects under `G:\Code\Slop Reels\` automatically inherit the shared `G:\Code\Slop Reels\node_modules` (including Chrome Headless Shell via `remotion.config.ts`), and external directories are auto-junctioned by `scaffold_video.ps1`. Only run `npm install` once in `G:\Code\Slop Reels\` if shared `node_modules` is missing.

### 2. Prepare Voice-Over Audio & Timestamps

- **Path A — ElevenLabs API (`scripts/elevenlabs_tts.py`) — STRICT TWO-STEP CREDIT GATE:**
  - **Default Voice ID (always use unless user explicitly asks for another voice):** **Liam** (`TX3LPaxmHKxFdv7VOQHJ` — *Liam - Energetic, Social Media Creator*, `premade`, works on Free & Paid API tiers).
  - Script reads `ELEVENLABS_API_KEY` (plus optional overrides `ELEVENLABS_VOICE_ID`, `ELEVENLABS_MODEL_ID`) from environment or `.env` (`<project>/.env`, `G:\Code\Slop Reels\.env`, or `<skill_dir>/.env`). If the key is missing, tell the user where to place `ELEVENLABS_API_KEY=...` and wait.
  - **Model selection + Live Credits Check (always run once API is connected, unless the user already specified a `model_id`):**
    1. Run `models` (read-only, does not deduct credits — automatically fetches live account credits + available TTS models):
       ```powershell
       python "C:\Users\eq\.gemini\config\skills\creating-sketch-explainer-reels\scripts\elevenlabs_tts.py" models --project "<target-project-dir>"
       ```
    2. Show the user their **live account credits** (`Account credits` from script output, e.g. `6,207 / 10,000 credits`, reset date — NEVER write a confusing `(0 Credit)` / `(0 kredit)` label!) along with the available models (`model_id`, nama model, tarif kredit/karakter), confirm voice default **Liam** (`TX3LPaxmHKxFdv7VOQHJ`), and **ask which model they want to use**. Wait for their choice before running `plan`.
  - Save the clean narration script to `<target-project-dir>\public\audio\script.txt`, then run **`plan` (dry-run — no credits deducted)** with voice **Liam** (`TX3LPaxmHKxFdv7VOQHJ`) and the user's chosen `--model`:
    ```powershell
    python "C:\Users\eq\.gemini\config\skills\creating-sketch-explainer-reels\scripts\elevenlabs_tts.py" plan --project "<target-project-dir>" --script "<target-project-dir>\public\audio\script.txt" --voice "TX3LPaxmHKxFdv7VOQHJ" --model "<chosen-model-id>"
    ```
  - **STOP BEFORE SPENDING CREDITS:** Show the user the exact plan summary (Voice **Liam**, Model, Chunk count, Total billable chars & estimated cost in credits, **Live remaining account credits** & reset date, and estimated remaining balance after run — state clearly *"dry-run, saldo belum terpotong"* instead of `(0 kredit)`) and ask for explicit confirmation. **NEVER pass `--approve` until the user explicitly confirms.**
  - After explicit confirmation, run `generate` with the exact `--plan-hash`:
    ```powershell
    python "C:\Users\eq\.gemini\config\skills\creating-sketch-explainer-reels\scripts\elevenlabs_tts.py" generate --project "<target-project-dir>" --approve --plan-hash <hash>
    ```
    This writes `<target-project-dir>\public\audio\voiceover.mp3` AND `<target-project-dir>\public\audio\words.json` (exact word-level timestamps for 1:1 caption syncing) and prints actual billed credits + updated remaining account credits.

- **Path B — User-Supplied Voice-Over File:**
  - Copy the user's audio into `<target-project-dir>\public\audio\voiceover.<ext>`.
  - Measure exact duration and speech pauses via `ffprobe` and `ffmpeg silencedetect` (commands in [references/scene-catalog.md](./references/scene-catalog.md)).

### 3. Implement Approved Storyboard in `src/data/exampleScript.ts`
- Follow the confirmed storyboard scene-by-scene (including any approved `custom` scenes), locking every scene duration and word timestamp to the real measured voice-over length (`+0.4–0.8s` breathing tail on the final scene). Pace avg `3.5–4.5s` per beat for `9:16` Reels, or `4.5–7.5s` per visual beat / chapter card for `16:9` Long Videos.
- Built-in responsive scenes (`9:16` + `16:9`): `shelf_hook`, `stamp_reveal`, `compare_bars`, `pivot_chip`, `curtain_teaser`, `growth_payoff`, `outro_cta` (**no stickman / human figure in the ending**). Consult [references/scene-catalog.md](./references/scene-catalog.md) for schemas, 16:9 safe zones, GPU/CPU catalogs, and adding custom scenes.
- Set `format: "9:16" | "16:9"`, `showCaptions: true | false`, `voiceoverFile: "audio/voiceover.<ext>"`, `bgmFile: "audio/bgm.wav"` (`bgmVolume: 0.14`), word-level `captions` (derived directly from `words.json` when using ElevenLabs; highlight 1–2 punch words per line with `highlight: true`), and synced `sfx` cues (`pop`, `ding`, `whoosh`, `slam`).

### 4. Apply Strict Visual & Audio Invariants
- **Canvas & Style**: `30fps`, `1080×1920` (`ExplainerReel`) or `1920×1080` (`ExplainerLong`), clean warm cream graph paper (`#eee8dd`, `80px` grid — **no brown horizontal shelf line across the background**), thick black ink outlines (`#16161a`), SVG `#sketch-wobble` filter, flat accent fills.
- **Safe Zones & Captions**:
  - `9:16`: Top floating `CaptionPill` (`top: 300px`). Keep all scene graphics/tags at **`y >= 480px`**.
  - `16:9`: Bottom YouTube-style `CaptionPill` (`bottom: 44px`, occupying `y = 895–1045`, or hidden via `showCaptions: false`). Keep all widescreen scene graphics/tags inside **`y = 45–880px`**.
- **Opacity & Staged Reveals**: Every element waiting for a cue (`frame < triggerFrame`) MUST have **`opacity: 0`** (or be unmounted) and animate cleanly `0 → 1` on entry — **never** render visible ghost placeholders (`0.12–0.25` opacity). Keep active ink artwork, veils, and dimmed/off states solid (`opacity: 1`) using muted flat colors or shortened geometry.
- **Outro / Ending**: **NO stickman / cartoon human character (`StickFigure`)** in the ending scene.
- **Audio**: Keep `bgmFile: "audio/bgm.wav"` (`bgmVolume: 0.14`, looped with fade-in/out) enabled unless the user asks for no music, plus synced SFX (`public/sfx/{pop,ding,whoosh,slam}.wav`).

### 5. Verify Before Delivering
- Run `npm run typecheck` (`tsc --noEmit`) — must pass with zero errors.
- Audit every `opacity` / `fillOpacity` in `src/scenes/` to confirm zero pre-entry ghost placeholders (`frame >= X ? 1 : 0.x`).
- Render key still frames for the active composition (`ExplainerReel` for 9:16, `ExplainerLong` for 16:9):
  ```powershell
  npx remotion still <ExplainerReel|ExplainerLong> out/preview_<scene>.png --frame=<N>
  ```
  Inspect BOTH **early pre-trigger frames** and **peak busy frames** (including the outro) visually for pre-entry ghosting, caption overlap, text overflow, layout alignment, and absence of stickman in the ending.
- Only run full `npm run render` (`out/video.mp4`) after stills pass visual inspection (or offer `npm run dev` Studio preview first).

## Quick Reference

| Aspect | Value / File |
|---|---|
| Required intake (4 items) | 1. Topik · 2. Script (kirim atau minta buatin draft + ACC) · 3. Format (`9:16` Reels vs `16:9` Long) · 4. VO source (ElevenLabs API vs user audio) |
| Storyboard Gate (fast HTML/SVG) | 1-step simple HTML/SVG sketch board with **Big Split-Stage Viewer** (`220×390` for `9:16`, `520×292` for `16:9`, Prev/Next + Safe Zone, no subagent/Remotion wait); loop revisions until **fix** |
| Master template | `C:\Users\eq\.gemini\config\skills\creating-sketch-explainer-reels\assets\template` |
| Scaffold script | `powershell -File "...\scripts\scaffold_video.ps1" -TargetDir "<dir>" -Format "9:16\|16:9" [-NoCaptions]` |
| ElevenLabs TTS script | `python "...\scripts\elevenlabs_tts.py" <quota\|voices\|models\|plan\|generate --approve>` (voice default **Liam** `TX3LPaxmHKxFdv7VOQHJ`; `models` & `plan` tampilkan saldo kredit akun live) |
| Default output folders | `9:16` → next `G:\Code\Slop Reels\Vid <N>` · `16:9` → next `G:\Code\Slop Reels\Long <N>` |
| Compositions & FPS | `ExplainerReel` (`1080×1920`) · `ExplainerLong` (`1920×1080`) · **`30fps`** |
| Caption placement | `9:16` top pill (`y = 300px`) · `16:9` bottom pill (`bottom = 44px`, toggle via `showCaptions: false`) |
| Shared dependencies | `G:\Code\Slop Reels\node_modules` (auto-inherited under parent root, auto-junctioned outside) |
| Built-in scenes | `shelf_hook`, `stamp_reveal`, `compare_bars`, `pivot_chip`, `curtain_teaser`, `growth_payoff`, `outro_cta` |
| GPU & CPU catalogs | Auto-triggered by `model` / `label` (`gpuCatalog.ts`, `cpuCatalog.ts`) |
| Bundled Audio | Auto BGM `public/audio/bgm.wav` + SFX `public/sfx/{pop,ding,whoosh,slam}.wav` |

## Common Mistakes & Red Flags

| Mistake / Rationalization | Fix |
|---|---|
| Assuming `9:16` Reels or uploaded audio on bare `/creating-sketch-explainer-reels` | STOP at the Intake Gate and ask all 4 items (topik, script/buatin draft, `9:16` vs `16:9`, ElevenLabs vs own VO) |
| Scaffolding or calling ElevenLabs on an unapproved draft script | When user asks you to draft the script from a topic, present the draft and STOP until user gives explicit ACC before moving to Storyboard |
| Spawning a slow subagent, drawing overly intricate SVGs, running `remotion still`, or rendering tiny unreadable thumbnails at Storyboard Gate | Write a fast 1-step simple HTML/SVG sketch board directly using the **Big Split-Stage Viewer** (`220×390` for `9:16`, `520×292` for `16:9`, Prev/Next + Safe Zone) |
| Skipping storyboard confirmation or starting to scaffold/code right after script is ready | Always present the Big-Stage HTML/SVG sketch storyboard + table first and STOP (looping revisions directly) until user confirms **fix** |
| Running `elevenlabs_tts.py plan` with a guessed model or `generate --approve` right away, or writing `(0 Credit)` instead of live account balance | Run `models` first to show **live account credits** + model options and ask which `model_id` the user wants (default voice **Liam** `TX3LPaxmHKxFdv7VOQHJ`); then run `plan` (dry-run), show cost + live remaining credits, and wait for explicit approval |
| Rendering `ExplainerReel` for a 16:9 video or placing 16:9 graphics at `y > 880px` | Pass `-Format "16:9"`, render `ExplainerLong`, and keep stage inside `y = 45–880px` above bottom `CaptionPill` |
| Running `npm install` inside a `Vid <N>` or `Long <N>` folder | Skip per-video `npm install` — `G:\Code\Slop Reels\node_modules` is shared across all projects |
| Drawing a stickman / cartoon person in the ending | Never put `StickFigure` or people in the outro; use product + clean CTA banner/stamp |
| Leaving ghost placeholders (`opacity: frame >= X ? 1 : 0.15`) before an element's cue | Set `opacity: 0` (or conditionally mount) before `triggerFrame`, animate cleanly `0 → 1` on entry |
| Delivering without inspecting early & peak rendered stills | Audit `opacity` in `src/scenes/` and visually inspect BOTH pre-trigger and peak stills before full render |
