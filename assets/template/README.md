# Sketch Explainer Template (Remotion · 9:16 & 16:9 · 30fps)

Template proyek video explainer bergaya **2D hand-drawn graph-paper motion graphics** (Remotion) yang mendukung format vertikal **Reels / Shorts (9:16)** maupun horizontal **YouTube Long Video (16:9)**.

## Fitur Utama
- **Dual Format & Frame Rate (`30fps`)**:
  - `ExplainerReel` — `1080×1920` (9:16 Reels / Shorts / TikTok), caption pill di **atas**.
  - `ExplainerLong` — `1920×1080` (16:9 YouTube Long Video), layout widescreen, caption pill di **bawah** (bisa dimatikan via `showCaptions: false`).
- **Kanvas Kertas Kotak-Kotak + Efek Goresan Tangan**: Latar `#eee8dd` dengan SVG wobble filter otomatis (`NotebookCanvas.tsx`).
- **Caption Pill + Sorotan Kuning**: Muncul kata demi kata lengkap dengan highlight kuning pada kata kunci (`CaptionPill.tsx`), otomatis menyesuaikan posisi atas (9:16) atau bawah (16:9).
- **7 Template Scene Responsif 9:16 & 16:9** (`src/scenes/`):
  1. `shelf_hook` — Pan horizontal melewati daftar brand/produk populer → berhenti di penantang baru.
  2. `stamp_reveal` — Kartu produk + ikon/bendera naik + stempel miring membanting dengan getaran mikro.
  3. `compare_bars` — Perbandingan 2 produk (bertumpuk di 9:16, berdampingan kiri-kanan + VS di 16:9) + tag harga miring + grafik batang horizontal.
  4. `pivot_chip` — Produk lama berputar lalu disingkirkan oleh chip topik baru yang tersenyum.
  5. `curtain_teaser` — Tirai merah bergaya spidol + produk misteri `?` + grafik klaim + stempel skeptis.
  6. `growth_payoff` — Tumpukan koin + grafik batang vertikal melonjak + angka persentase berjalan.
  7. `outro_cta` — Kartu penutup grafis bersih (banner, produk, tombol CTA & hati — tanpa stickman).
- **Audio, BGM Otomatis & SFX**: Backsound royalty-free bawaan (`public/audio/bgm.wav`, looping otomatis + fade in/out pelan di volume `0.14`) + slot voice-over di `public/audio/` + 4 SFX (`pop.wav`, `ding.wav`, `whoosh.wav`, `slam.wav`) di `public/sfx/`.

## Cara Pakai

> **Shared Dependencies**: Semua proyek di bawah `G:\Code\Slop Reels\` otomatis memakai satu folder `G:\Code\Slop Reels\node_modules` (termasuk Chrome Headless Shell) lewat `remotion.config.ts`. **Tidak perlu menjalankan `npm install` di dalam folder proyek.** Jika ingin install/update package, cukup jalankan `npm install` sekali di `G:\Code\Slop Reels\`.

### 1. Preview interaktif di Remotion Studio
```powershell
npm run dev
```

### 2. Edit konten untuk video baru
Buka **`src/data/exampleScript.ts`**:
- Atur `format: "9:16"` atau `"16:9"`, serta `showCaptions: true | false`.
- Ganti teks `captions`, judul, label, angka, warna, dan urutan `scenes`.
- Taruh rekaman narasi / hasil ElevenLabs di `public/audio/voiceover.mp3`, lalu aktifkan baris `voiceoverFile: "audio/voiceover.mp3"`.
- Tambahkan atau geser `sfx` (`pop`, `ding`, `whoosh`, `slam`) agar pas di setiap kemunculan elemen dan transisi.

### 3. Render ke MP4
```powershell
npm run render        # Sesuai format default proyek
npm run render:reel   # Paksa render 9:16 (ExplainerReel)
npm run render:long   # Paksa render 16:9 (ExplainerLong)
```

### 4. Render 1 frame preview (PNG)
```powershell
npm run render:still
npm run render:still:long
```
