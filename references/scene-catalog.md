# Scene Catalog & Visual System Reference

Reference specification for the bundled Remotion template at `./assets/template` inside this skill (`C:\Users\eq\.gemini\config\skills\creating-sketch-explainer-reels\assets\template`).

## 1. Visual Design Tokens (`src/theme.ts`)

- **Canvas & Compositions (`30fps`)**:
  - **Reels / Shorts (`ExplainerReel`)**: `1080×1920` (`9:16`), `format: "9:16"`.
  - **Long Video (`ExplainerLong`)**: `1920×1080` (`16:9`), `format: "16:9"`.
- **Paper background**: `#eee8dd` with `80px × 80px` grid lines (`rgba(150, 138, 118, 0.28)`).
- **Hand-drawn stroke**: `#16161a`, `6–8px` stroke width, wrapped with SVG `filter: "url(#sketch-wobble)"` (`feTurbulence` + `feDisplacementMap`).
- **Fonts**:
  - Captions: `Inter` (600/700/800), `44px` (9:16) / `38px` (16:9), bold black `#16161a`, upcoming words `#a9a49c`.
  - In-graphic labels/stamps/charts: `Patrick Hand`, uppercase marker feel.
- **Accent palette**:
  - Highlight yellow: `#fbc50f` (active caption words, price tags, title banners)
  - Alert red: `#ef462b` (stamps like `BLACKLISTED`/`CLAIMED`, red curtains, hearts)
  - Chart green: `#24993f` · Banner green: `#9bd628` · Nvidia green: `#6da003`
  - Challenger orange: `#f7a015` · AI purple: `#7651d6` · Brand blue: `#406bfb`
  - Gold coins: `#d8a454` (no brown horizontal shelf line on the canvas background)

## 2. Layout Safe Zones

### A) Vertical Reels / Shorts (`1080×1920`, `ExplainerReel`)

| Y range (px) | Zone | Rule |
|---|---|---|
| `0 – 280` | Platform top chrome | Leave blank graph paper |
| `280 – 470` | `CaptionPill` zone (`top: 300px`) | Reserved for 1–2 line floating pill |
| `480 – 1420` | Primary stage | Place banners, products, charts, curtains, CTA badges here |
| `1420 – 1920` | Platform bottom chrome | Leave blank graph paper |

### B) Horizontal Long Video (`1920×1080`, `ExplainerLong`)

| Y range (px) | Zone | Rule |
|---|---|---|
| `0 – 40` | Top breathing margin | Keep clear of edge clipping |
| `45 – 880` | Widescreen primary stage | Side-by-side cards, split columns, charts, banners (clean graph paper, no brown shelf line) |
| `895 – 1045` | Bottom `CaptionPill` / YouTube scrub bar zone | Reserved for YouTube-style bottom subtitle pill (`bottom: 44px`, `maxWidth: 1440px`, optional `showCaptions: false`) |

`VideoScript` format & caption controls (`src/types.ts`):
```ts
{
  title: string;
  format?: "9:16" | "16:9";        // Drives default composition order in Root.tsx
  showCaptions?: boolean;          // Default true; set false for clean 16:9 YouTube CC videos
  captionPosition?: "top" | "bottom"; // Defaults to "top" in 9:16, "bottom" in 16:9
  voiceoverFile?: string;
  bgmFile?: string | null;
  bgmVolume?: number;
  scenes: SceneData[];
}
```

## 3. Built-in Scene Types (`src/types.ts`)

All 7 built-in scenes automatically adapt to both `1080×1920` (9:16) and `1920×1080` (16:9) via `useVideoConfig()` + `isLandscapeCanvas(width, height)`.

Every scene inherits `BaseScene`:
```ts
{
  id: string;
  durationSec: number;
  transitionIn?: "cut" | "slide-left" | "slide-up" | "diagonal-wipe" | "zoom";
  captions: Array<{
    startSec: number;
    endSec: number;
    words: Array<{ text: string; atSec: number; highlight?: boolean }>;
  }>;
  sfx?: Array<{ atSec: number; sfx: "pop" | "ding" | "whoosh" | "slam"; volume?: number }>;
}
```

### 1) `shelf_hook` (`ShelfHookScene.tsx`)
Horizontal pan across familiar items ending on a challenger with optional `?`. Automatically pans by full canvas `width` (`1080px` in 9:16, `1920px` in 16:9) on clean graph paper (no brown shelf line).
- `bannerText: string`, `bannerColor?: string`
- `items: Array<{ label, sublabel?, model?, kind: "gpu-dual" | "gpu-triple" | "chip", accentColor, chipFill?, showQuestionMark? }>`
- **SFX tip**: `pop` at `0.05s`, `whoosh` on each pan step, `ding` on the challenger reveal.

### 2) `stamp_reveal` (`StampRevealScene.tsx`)
Hero card + rising top emblem/flag + angled stamp slam with impact micro-shake on clean graph paper. Centers above bottom caption zone in 16:9.
- `cardKind: "gpu-triple" | "gpu-dual" | "chip"`, `cardLabel?`, `cardModel?`, `accentColor`
- `badgeTopColor?`, `badgeTopEmoji?`
- `stampText`, `stampColor?`, `stampAtSec`
- **SFX tip**: `slam` (`volume: 0.7–0.85`) at exact `stampAtSec`.

### 3) `compare_bars` (`CompareBarsScene.tsx`)
2-product showdown with angled `PriceTag`s + animated horizontal comparison bars below:
- **9:16**: vertical stack (`topCard` above `bottomCard`).
- **16:9**: widescreen **side-by-side** (`topCard` left · red `VS` center · `bottomCard` right) + wide horizontal bars below (`maxBarWidth: 1480`).
- `topCard`: `{ name, model?, price, priceColor?, metricLabel, metricValue, barColor, accentColor, kind }`
- `bottomCard`: same + `eyes?: boolean`
- **SFX tip**: `pop` on top tag (`0.05s`), `slam` when rival drops (`0.55s`), `pop` on second tag (`1.75s`), `ding` when bars grow (`2.05s`).

### 4) `pivot_chip` (`PivotChipScene.tsx`)
Old product spins 360° and gets knocked off-screen by a smiling, radiating topic chip dropping from top. Uses full canvas `height` for entry/exit travel and centers above bottom caption zone in 16:9.
- `outgoingAccent`, `outgoingModel?`, `outgoingKind?`, `incomingLabel`, `incomingModel?`, `incomingColor`, `pivotAtSec`
- **SFX tip**: `whoosh` at start, `slam` at `pivotAtSec + 0.05s`, `ding` at `pivotAtSec + 0.35s`.

### 5) `curtain_teaser` (`CurtainTeaserScene.tsx`)
Hand-scribbled red stage curtains framing a white cloth-shrouded `?` product, yellow title badge, animated claim bars, and optional skeptical stamp:
- **9:16**: vertical stack (shrouded card above, claim bars below).
- **16:9**: two-column theater stage (shrouded card + stamp on left, animated claim bars on right) on clean graph paper.
- `titleBadge`, `titleBadgeColor?`
- `claims: Array<{ label, widthPct, color, atSec }>`
- `stampText?`, `stampAtSec?`

### 6) `growth_payoff` (`GrowthPayoffScene.tsx`)
Big section heading + gold coin stack callout + grey baseline bar vs surging green vertical bar with animated `+N%` counter pushing the product upward. Adapts bar heights and shelf line (`y = 805` in 16:9) so the riding product never clips the top edge and labels stay above bottom captions.
- `heading`, `coinLabel`, `leftBarLabel`, `rightBarLabel`, `surgePercent`, `surgeAtSec`, `cardAccent`, `cardModel?`, `cardKind?`

### 7) `outro_cta` (`OutroCtaScene.tsx`) — **No Stickman**
Clean graphic outro card with headline banner, centered product icon + popping red heart, and bold yellow CTA badge (no stickman / cartoon human figure).
- `headline`, `ctaBadge?` (default `"FOLLOW · LIKE · COMMENT"`), `sublabel?`, `cardAccent`, `cardModel?`, `cardKind?`, `showHeartAtSec?`

## 3B. Series-Accurate GPU & CPU Design Systems (`gpuCatalog.ts` & `cpuCatalog.ts`)

Both `CartoonGPU` and `CartoonChip` accept `model?: string` (case-insensitive) — and all built-in scenes auto-detect series names from `label`, `name`, or `cardLabel` (supports both GPU vs GPU and CPU vs CPU comparisons via `kind: "chip"`):

- **GPU Catalog (`src/components/gpuCatalog.ts`, preview `GpuShowcase` frames 0–2)**:
  - **NVIDIA**: Retro bare green PCB (`NV1`, `RIVA TNT`, `GeForce 256/2/3/4`) · Classic blower (`FX 5800` heatpipe, `8800 GTX`, `GTX 280/480/680`) · Mini/passive (`GT 210–1030`, `GTX 750 Ti/1050`) · Silver NVTTM window blower (`GTX 780/980/1080 Ti`, `Titan`) · Compact dual (`GTX 1660`, `RTX 3060`, `RTX 4060`, `RTX 5060`) · Turing silver/gold FE (`RTX 2060–2080 Ti`, `Titan RTX`) · Ampere X-frame hourglass (`RTX 3060 Ti–3090`) · Ada sculpted/stealth/chonky FE (`RTX 4060 Ti–4090`, Super all-black) · Blackwell double flow-through (`RTX 5070–5090`).
  - **AMD / ATI**: Retro bare crimson PCB (`ATI Rage`, `9800 Pro`, `X1900`) · Red-stripe blower (`HD 2900–7970`) · Angular slash & corner `R` cube (`R9 290X`, `Fury X`, `Vega 56/64`, `Radeon VII`) · Polaris dual/blower (`RX 480–590`) · RDNA 1 ribbed dented blower (`RX 5700/5700 XT`) · RDNA 2 silver bezel + red `R` hubs (`RX 6400–6950 XT`) · RDNA 3 stealth matte-black + `///` red marks (`RX 7600–7900 XTX`) · RDNA 4 cyber-angular (`RX 9060–9070 XT`).
  - **Intel**: Retro bare blue AGP PCB (`Intel i740`) · White + blue slash (`Iris Xe DG1`) · Alchemist rounded LE + RGB/chrome rim (`Arc A310–A770`) · Battlemage sharp stealth LE (`Arc B570/B580/B770`) · Celestial (`Arc C-series`).
- **CPU Catalog (`src/components/cpuCatalog.ts` + `cpuRenderer.tsx`, preview `CpuShowcase` frames 0–3)**:
  - **Intel**: Ceramic/plastic DIP (`4004`, `8008`, `8080`, `8086`) · Gold ceramic PGA (`286/386/486 DX`, `Pentium`, `Pentium Pro`) · Slot 1 cartridge (`Pentium II`) · Exposed naked die (`Pentium III`) · Square winged IHS (`Pentium 4`, `Core 2 Duo/Quad`, `Core i3/i5/i7/i9` 1st–11th Gen) · Tall rectangular LGA 1700/1851 (`Core` 12th–14th Gen, `Core Ultra 5/7/9`) · Server HEDT (`Xeon`).
  - **AMD**: Ceramic PGA (`Am386/486`, `K5`, `K6-2/III`) · Slot A cartridge (`Athlon Slot A`) · Naked die + 4 corner foam pads (`Athlon XP`, `Duron`) · Classic square AM4/AM3 PGA (`Athlon 64`, `Phenom II`, `FX-8350`, `Ryzen 1000–5000`, `5800X3D`) · Iconic 8-cutout AM5 "Octopus" IHS (`Ryzen 7000/8000/9000`, `7800X3D`, `9800X3D`) · HEDT/Server (`Threadripper` orange carrier rail, `EPYC`).
  - **Apple Silicon**: `A4–A19 Pro` mobile BGA · `M1–M5` (2 silver unified RAM blocks), `Pro / Max` (4 RAM blocks), `Ultra` (double-wide UltraFusion + 8 RAM blocks).
  - **Mobile / ARM / Server / Open / Retro**: Qualcomm (`Snapdragon 800–8 Gen 3`, `8 Elite`, `X Elite`) · MediaTek (`Helio G99`, `Dimensity 1200–9400`) · Samsung (`Exynos 2200–2500`) · Google (`Tensor G1–G5` 4-color bar) · Huawei (`Kirin 980–9020`) · NVIDIA (`Tegra X1`, `Grace / GB200`) · ARM (`Cortex`, `Neoverse`) · `RISC-V` · `Unisoc` · Retro legends (`MOS 6502`, `Zilog Z80`, `Motorola 68000`, `PowerPC G3–G5`, `IBM POWER10`, `Cyrix 6x86`).

## 4. Adding New Custom Scenes

When a video needs a visual not covered by the 7 built-in scenes (e.g., racing track, laptop chassis, gauges, silicon die comparison, timeline, diagram):
1. Create `src/scenes/<NewScene>.tsx` wrapped in `<SceneWrapper transitionIn={scene.transitionIn}>`.
2. Reuse `COLORS`, `FONTS`, `isLandscapeCanvas(width, height)`, `SketchPrimitives` (`ShelfLine`, `SketchBanner`, `SketchStamp`, `SketchBar`, `PriceTag`), `SketchCharacters` (`CartoonGPU`, `CartoonChip`), and `filter: "url(#sketch-wobble)"`.
3. Respect format safe zones:
   - `9:16`: keep all graphics at `y = 480–1420` (below top `CaptionPill`).
   - `16:9`: keep all graphics at `y = 45–880` (above bottom `CaptionPill` / YouTube player bar) and take advantage of the `1920px` width (multi-column / horizontal diagrams).
4. Derive all continuous animations from `frame / fps` (never hardcoded 60fps multipliers) so motion runs smoothly at `30fps`.
5. **Zero ghost opacity on staged reveals & solid flat ink fills**:
   - Before an element's trigger (`frame < triggerF`), its opacity MUST be `0` (or conditionally omit it) — never `0.12`–`0.25`.
   - Use a clamped spring entry so it pops smoothly from `0` to `1`:
     ```ts
     const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
     const pop = frame < triggerF ? 0 : spring({ frame: frame - triggerF, fps, config: { damping: 18, stiffness: 200 } });
     const opacity = frame < triggerF ? 0 : clamp01(pop * 1.5);
     const scale = interpolate(pop, [0, 1], [0.78, 1]);
     ```
   - For "off / dimmed / disabled" visual states, keep `opacity: 1` with muted solid fills (`COLORS.metalLight`, `#b5b0a6`) or shortened ray/bar geometry instead of washed-out semi-transparent elements (`0.14`–`0.72`).
   - For occluding veils or dark cards covering text underneath, use a solid hex fill (`#1c202a`) rather than semi-transparent `rgba(...)` so covered ink never ghosts through.
6. Never place a stickman / cartoon person in the ending scene.
7. Add the discriminated union member to `SceneData` in `src/types.ts` and register its `case` in `src/ExplainerVideo.tsx`.
8. Before full MP4 render, inspect BOTH early pre-trigger frames and peak busy frames (confirming zero overlaps and safe caption clearance).

## 5. Audio, ElevenLabs TTS & Voiceover Sync Rules

- **Automatic BGM (Required by default)**: `ExplainerVideo.tsx` automatically loops `public/audio/bgm.wav` (copied by `scaffold_video.ps1`) with smooth `0.6s` fade-in and fade-out at `bgmVolume: 0.14` (gently ducked under narration). To use a custom music track, place it in `public/audio/` and set `bgmFile: "audio/<custom>.mp3"`.
- **Option A — ElevenLabs API (`scripts/elevenlabs_tts.py`)**:
  - **Default Voice ID**: **Liam** — `TX3LPaxmHKxFdv7VOQHJ` (*Liam - Energetic, Social Media Creator*, `premade`, always used automatically unless overridden by `--voice` or `ELEVENLABS_VOICE_ID`).
  - **Model ID selection & live credit check**: Once API is connected, run `python ".../scripts/elevenlabs_tts.py" models` (read-only; prints live account credit balance + available TTS models) and ask the user which `model_id` to use (unless the user already named a model).
  - Reads `ELEVENLABS_API_KEY` (and optional overrides `ELEVENLABS_VOICE_ID`, `ELEVENLABS_MODEL_ID`) from environment or `.env` (`<project>/.env`, `G:\Code\Slop Reels\.env`, or `<skill_dir>/.env`).
  - Free inspection: `python ".../scripts/elevenlabs_tts.py" quota` · `voices [--search TEXT]` · `models`.
  - Step 1 (dry-run, no credits deducted): `python ".../scripts/elevenlabs_tts.py" plan --project "<dir>" --script "<file>" --voice "TX3LPaxmHKxFdv7VOQHJ" --model "<chosen-model-id>"` — splits long scripts cleanly into chunks, calculates billable characters & estimated credits, shows live remaining account credits + post-run estimate, and saves `public/audio/elevenlabs_plan.json`.
  - Step 2 (ONLY after explicit user confirmation): `python ".../scripts/elevenlabs_tts.py" generate --project "<dir>" --approve --plan-hash <hash>` — calls `/with-timestamps`, caches chunks under `public/audio/.eleven_cache/`, stitches `public/audio/voiceover.mp3`, writes exact word timings to `public/audio/words.json`, and prints actual billed credits + updated remaining account credits.
  - Use `words.json` directly to populate scene durations and `captions[].words[].atSec` (convert global `startSec` to scene-relative `atSec = word.startSec - sceneStartSec`).
- **Option B — User-Supplied Voice-Over Audio**:
  - Copy the user's audio into `public/audio/voiceover.<ext>` and set `voiceoverFile: "audio/voiceover.<ext>"` in `src/data/exampleScript.ts`.
  - Measure exact voice-over length and speech pauses before laying out scenes:
    ```powershell
    ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "<path-to-voiceover>"
    ffmpeg -i "<path-to-voiceover>" -af silencedetect=noise=-32dB:d=0.18 -f null - 2>&1 | Select-String "silence_"
    ```
- Ensure `sum(scene.durationSec)` covers the full measured voice-over duration (add `+0.4–0.8s` breathing tail on the final scene so speech never clips).
- Target ~1 SFX every `1.2–1.8s` for Reels (or `2.0–3.5s` on calmer analytical stretches of Long Videos) using `whoosh`, `slam`, `pop`, `ding` at `volume: 0.45–0.72`.
