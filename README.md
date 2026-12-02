# creating-sketch-explainer-reels

Agent skill + bundled Remotion template untuk membuat video explainer 2D bergaya kertas kotak-kotak (*hand-drawn graph-paper motion graphics*, `30fps`) dalam format:

- **Reels / Shorts / TikTok (`9:16`, `1080×1920`)** — `ExplainerReel` (caption pill di atas)
- **YouTube Long Video (`16:9`, `1920×1080`)** — `ExplainerLong` (layout widescreen, caption pill di bawah & opsional)

## Isi Repository

- `SKILL.md` — Instruksi utama skill (Intake Gate 4 pertanyaan wajib, optional script draft + ACC, Storyboard Gate **sketsa wireframe cepat di chat** sampai fix + papan visual HTML/SVG opsional jika diminta, alur ElevenLabs 2-tahap aman kredit, layout & QA invariants)
- `agents/storyboard-artist.md` — Panduan & role prompt **Storyboard Artist** (Mode cepat: sketsa wireframe + tabel di chat; Mode visual opsional: `storyboard.json` + custom SVG)
- `scripts/render_storyboard.py` — Generator opsional papan storyboard visual HTML/SVG interaktif di kertas kotak-kotak `#eee8dd` (dipakai hanya jika user meminta preview visual HTML)
- `references/scene-catalog.md` — Spesifikasi 7 scene bawaan, katalog desain GPU & CPU, safe zone `9:16` / `16:9`, dan aturan audio
- `scripts/scaffold_video.ps1` — Generator proyek Remotion dari template (`-Format "9:16" | "16:9"`, `-NoCaptions`, shared `node_modules`)
- `scripts/elevenlabs_tts.py` — Integrasi ElevenLabs API (`/with-timestamps`) dengan voice default `XA3P1cj7XJexe6Zq0ATX`, pilihan model live (`models`), simulasi biaya 0 kredit (`plan`), dan generasi `voiceover.mp3` + `words.json` (`generate --approve`)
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
