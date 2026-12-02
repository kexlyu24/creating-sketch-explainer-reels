# creating-sketch-explainer-reels

Agent skill + bundled Remotion template untuk membuat video explainer 2D bergaya kertas kotak-kotak (*hand-drawn graph-paper motion graphics*, `30fps`) dalam format:

- **Reels / Shorts / TikTok (`9:16`, `1080×1920`)** — `ExplainerReel` (caption pill di atas)
- **YouTube Long Video (`16:9`, `1920×1080`)** — `ExplainerLong` (layout widescreen, caption pill di bawah & opsional)

## Isi Repository

- `SKILL.md` — Instruksi utama skill (Intake Gate 4 pertanyaan wajib, optional script draft + ACC, Storyboard Gate **sketsa HTML/SVG cepat 1-langkah dengan Big Stage Viewer** sampai fix, alur ElevenLabs 2-tahap aman kredit, layout & QA invariants)
- `agents/storyboard-artist.md` — Panduan visual storytelling **Storyboard Artist** (pacing beat, anti-monoton, layout `9:16`/`16:9`, sketsa sederhana & skema JSON)
- `scripts/render_storyboard.py` — Generator papan storyboard visual HTML/SVG interaktif di kertas kotak-kotak `#eee8dd` (mode `inline` Big Split-Stage Viewer `220×390` / `520×292` dengan Prev/Next + mode `standalone` grid)
- `references/scene-catalog.md` — Spesifikasi 7 scene bawaan, katalog desain GPU & CPU, safe zone `9:16` / `16:9`, dan aturan audio
- `scripts/scaffold_video.ps1` — Generator proyek Remotion dari template (`-Format "9:16" | "16:9"`, `-NoCaptions`, shared `node_modules`)
- `scripts/elevenlabs_tts.py` — Integrasi ElevenLabs API (`/with-timestamps`) dengan voice default **Liam** (`TX3LPaxmHKxFdv7VOQHJ`), cek saldo kredit akun live & pilihan model (`models`), simulasi biaya dry-run (`plan`), dan generasi `voiceover.mp3` + `words.json` (`generate --approve`)
- `assets/template/` — Template Remotion lengkap (7 scene responsif `9:16`/`16:9`, katalog GPU/CPU, BGM & SFX bawaan)

## Instalasi Skill

Clone langsung ke folder skills agent kamu (contoh untuk Antigravity / Gemini):

```powershell
git clone https://github.com/kexlyu24/creating-sketch-explainer-reels.git "$HOME\.gemini\config\skills\creating-sketch-explainer-reels"
```

## Setup ElevenLabs (Opsional)

Tambahkan `ELEVENLABS_API_KEY` di environment variable atau di file `.env` (di folder workspace proyek, `G:\Code\Slop Reels\.env`, atau folder skill ini — `.env` diabaikan oleh `.gitignore`):

```env
ELEVENLABS_API_KEY=your_api_key_here
```
