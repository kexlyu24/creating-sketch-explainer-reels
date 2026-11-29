import { COLORS } from "../theme";

export type CpuBrand =
  | "intel"
  | "amd"
  | "apple"
  | "qualcomm"
  | "mediatek"
  | "samsung"
  | "google"
  | "huawei"
  | "nvidia"
  | "ibm"
  | "arm"
  | "riscv"
  | "retro"
  | "generic";

/**
 * Distinct real-world CPU physical package archetypes (1971 -> 2026)
 * drawn in 2D hand-drawn TEK101 graph-paper ink style.
 */
export type CpuSilhouette =
  | "dip-ceramic"       // 1971-1982: Long horizontal DIP package w/ pin-1 notch & side legs (Intel 4004/8086, MOS 6502, Z80, Motorola 68000)
  | "ceramic-pga"       // 1982-1998: Square ceramic package w/ gold or silver metal cap + 4-side pins (386, 486, Pentium, K6-2, Cyrix, PowerPC)
  | "slot-cartridge"    // 1997-2000: Wide black ribbed Slot 1 / Slot A SECC cartridge w/ bottom gold edge (Pentium II/III, Athlon Slot A)
  | "exposed-die"       // 1999-2003: Naked iridescent silicon rectangle die + 4 corner foam pads (Athlon XP, Pentium III Coppermine)
  | "intel-square-ihs"  // 2001-2021: Teal-green square PCB + winged silver IHS (Pentium 4, Core 2 Duo, i7-2600K, i9-9900K)
  | "intel-rect-lga"    // 2021-2026: Tall elongated rectangular LGA 1700/1851 IHS (Core 12-14th Gen, Core Ultra 5/7/9)
  | "amd-am4-pga"       // 2003-2022: Forest-green square PCB w/ gold PGA pin fringe + smooth square silver IHS (Athlon 64, FX, Ryzen 1000-5000)
  | "amd-am5-octopus"   // 2022-2026: Iconic 8-cutout AM5 "octopus" silver IHS w/ exposed gold SMD capacitors (Ryzen 7000/8000/9000)
  | "hedt-monster"      // Oversized wide workstation/server multi-chiplet slab + carrier rail (Threadripper, EPYC, Xeon, NVIDIA Grace)
  | "apple-silicon"     // Apple M1-M5 / Pro / Max / Ultra (matte-black SoC + silver unified RAM blocks) & A-Series Bionic
  | "mobile-soc"        // Modern ARM/RISC-V BGA SoC (Snapdragon, Dimensity, Exynos, Google Tensor, Kirin, Tegra, ARM, RISC-V)
  | "generic-chip";     // Classic colorful cartoon chip fallback ("AI", "CHIP", etc.)

export interface CpuDesignSpec {
  brand: CpuBrand;
  silhouette: CpuSilhouette;
  /** Primary short brand line etched on package (e.g. "INTEL", "RYZEN", "APPLE", "SNAPDRAGON") */
  topText: string;
  /** Model line etched below (e.g. "4004", "i9-14900K", "9800X3D", "M4 MAX", "8 ELITE") */
  modelText: string;
  /** Optional small sub-tag pill (e.g. "3D V-CACHE", "LGA 1851", "ULTRA") */
  subTag?: string;
  width: number;
  height: number;
  pcbColor: string;
  ihsColor: string;
  accentColor: string;
  secondaryAccent?: string;
  textColor: string;
  pinColor: string;
  /** Feature flags */
  hasGoldLid?: boolean;
  hasX3dBadge?: boolean;
  hasGoogleColors?: boolean;
  ramBlocks?: 0 | 2 | 4 | 8; // Apple M-series unified memory modules
  isDoubleWide?: boolean;    // Apple Ultra dual-die
  carrierRailColor?: string; // Threadripper orange / EPYC slate / Xeon blue / Grace green
}

const cleanCpuQuery = (raw: string): string =>
  raw
    .toLowerCase()
    .replace(/[_/]+/g, " ")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Resolves any CPU model string across Intel, AMD, Apple, Qualcomm, MediaTek,
 * Samsung Exynos, Google Tensor, Huawei Kirin, NVIDIA Grace/Tegra, IBM/Motorola,
 * ARM, RISC-V, MOS 6502, Zilog Z80, etc.
 * Returns null if the string is a generic word (like "AI", "CHIP", "APPLE").
 */
export function matchCpuModel(rawModel?: string): CpuDesignSpec | null {
  if (!rawModel || !rawModel.trim()) {
    return null;
  }
  const q = cleanCpuQuery(rawModel);

  // =========================================================================
  // 1. RETRO LEGENDS & NON-x86 CLASSICS (1971 -> 2005)
  // =========================================================================
  // MOS 6502 / 6510 (1975 — Apple II, NES, C64)
  if (/\b(mos\s*)?65(02|10)\b/.test(q)) {
    const code = q.includes("6510") ? "6510" : "6502";
    return {
      brand: "retro",
      silhouette: "dip-ceramic",
      topText: "MOS",
      modelText: code,
      width: 372,
      height: 174,
      pcbColor: "#24272f",
      ihsColor: "#24272f",
      accentColor: "#d8dce3",
      textColor: "#f3f4f6",
      pinColor: "#cfd5de",
    };
  }

  // Zilog Z80 (1976 — ZX Spectrum, Game Boy lineage)
  if (/\b(zilog\s*)?z\s*80\b/.test(q)) {
    return {
      brand: "retro",
      silhouette: "dip-ceramic",
      topText: "ZILOG",
      modelText: "Z80",
      width: 372,
      height: 174,
      pcbColor: "#22242b",
      ihsColor: "#22242b",
      accentColor: "#ef462b",
      textColor: "#f5f5f5",
      pinColor: "#cfd5de",
    };
  }

  // Motorola 68000 / 68020 / 68040 (1979 — Macintosh, Amiga, Sega Genesis)
  const m68k = q.match(/\b(?:motorola\s*)?(?:mc\s*)?680(00|10|20|30|40|60)\b/);
  if (m68k) {
    const isDip = m68k[1] === "00" || m68k[1] === "10";
    return {
      brand: "ibm",
      silhouette: isDip ? "dip-ceramic" : "ceramic-pga",
      topText: "MOTOROLA",
      modelText: `680${m68k[1]}`,
      width: isDip ? 392 : 286,
      height: isDip ? 174 : 286,
      pcbColor: isDip ? "#23252c" : "#443d4d",
      ihsColor: isDip ? "#23252c" : "#d9b04c",
      accentColor: "#e6532c",
      textColor: isDip ? "#f5f5f5" : "#181a20",
      pinColor: "#cfd5de",
      hasGoldLid: !isDip,
    };
  }

  // IBM / Apple PowerPC (601, G3, G4, G5, POWER9/10)
  const ppc = q.match(/\b(power\s*pc\s*(?:60[134]|750|g[345])?|ppc\s*(?:g[345])?|ibm\s*power\s*\d+)\b/);
  if (ppc) {
    const isModernPower = /\bpower\s*(8|9|10|11)\b/.test(q);
    const label = q.includes("g5")
      ? "PPC G5"
      : q.includes("g4")
        ? "PPC G4"
        : q.includes("g3")
          ? "PPC G3"
          : isModernPower
            ? q.match(/power\s*\d+/)![0].toUpperCase()
            : "POWERPC";
    return isModernPower
      ? {
          brand: "ibm",
          silhouette: "hedt-monster",
          topText: "IBM",
          modelText: label,
          width: 382,
          height: 236,
          pcbColor: "#1d4e89",
          ihsColor: "#cfd5de",
          accentColor: "#0f62fe",
          textColor: "#16161a",
          pinColor: "#d9a441",
          carrierRailColor: "#0f62fe",
        }
      : {
          brand: "ibm",
          silhouette: "ceramic-pga",
          topText: "IBM / MOT",
          modelText: label,
          width: 286,
          height: 286,
          pcbColor: "#334d70",
          ihsColor: "#cfd5de",
          accentColor: "#2563eb",
          textColor: "#16161a",
          pinColor: "#d9a441",
          hasGoldLid: false,
        };
  }

  // Cyrix 6x86 / MII (1995-1998)
  if (/\bcyrix\b/.test(q)) {
    return {
      brand: "retro",
      silhouette: "ceramic-pga",
      topText: "CYRIX",
      modelText: q.includes("mii") ? "MII" : "6x86",
      width: 286,
      height: 286,
      pcbColor: "#2c2f38",
      ihsColor: "#e0b34c",
      accentColor: "#d9a441",
      textColor: "#16161a",
      pinColor: "#e0b34c",
      hasGoldLid: true,
    };
  }

  // =========================================================================
  // 2. APPLE SILICON (2010 -> 2026+)
  // =========================================================================
  // Apple M-Series (M1 / M2 / M3 / M4 / M5 — Base, Pro, Max, Ultra)
  const appleM = q.match(/\b(?:apple\s*)?m([1-6])(?:\s*(pro|max|ultra))?\b/);
  if (appleM) {
    const gen = appleM[1];
    const tier = appleM[2]?.toUpperCase() ?? "";
    const isUltra = tier === "ULTRA";
    const isMaxOrPro = tier === "MAX" || tier === "PRO";
    return {
      brand: "apple",
      silhouette: "apple-silicon",
      topText: "APPLE",
      modelText: tier ? `M${gen} ${tier}` : `M${gen}`,
      subTag: isUltra ? "ULTRAFUSION" : undefined,
      width: isUltra ? 396 : isMaxOrPro ? 336 : 300,
      height: isUltra ? 228 : 246,
      pcbColor: "#1a1c22",
      ihsColor: "#2b2f38",
      accentColor: "#d4d8e0",
      secondaryAccent: "#8b92a0",
      textColor: "#faf7f1",
      pinColor: "#9ea5b3",
      ramBlocks: isUltra ? 8 : isMaxOrPro ? 4 : 2,
      isDoubleWide: isUltra,
    };
  }

  // Apple A-Series Bionic / Pro (A4 .. A19 Pro)
  const appleA = q.match(/\b(?:apple\s*)?a([4-9]|1[0-9]|20)(?:\s*(pro|bionic|x|z))?\b/);
  if (appleA && (q.includes("apple") || q.includes("bionic") || q.includes("pro") || /^a(1[0-9]|20)\b/.test(q))) {
    const num = appleA[1];
    const suf = appleA[2] && appleA[2] !== "bionic" ? ` ${appleA[2].toUpperCase()}` : "";
    return {
      brand: "apple",
      silhouette: "apple-silicon",
      topText: "APPLE",
      modelText: `A${num}${suf}`,
      width: 266,
      height: 266,
      pcbColor: "#181a20",
      ihsColor: "#262a33",
      accentColor: "#d5dae2",
      textColor: "#faf7f1",
      pinColor: "#9ea5b3",
      ramBlocks: 0,
    };
  }

  // =========================================================================
  // 3. QUALCOMM SNAPDRAGON (2008 -> 2026+)
  // =========================================================================
  if (/\b(snapdragon|qualcomm|sd\s*[4678]\d{2}|sd\s*8\s*(?:gen|elite))\b/.test(q)) {
    const xSeries = q.match(/\bx\s*(elite|plus)\b/);
    const gen8 = q.match(/\b8\s*(elite(?:\s*2)?|gen\s*[1-5]|s\s*gen\s*\d)\b/);
    const numSeries = q.match(/\b([4678]\d{2}\+?)\b/);
    const modelText = xSeries
      ? `X ${xSeries[1].toUpperCase()}`
      : gen8
        ? `8 ${gen8[1].toUpperCase().replace(/\s+/g, " ")}`
        : numSeries
          ? numSeries[1].toUpperCase()
          : "8 ELITE";
    const isLaptop = Boolean(xSeries);
    return {
      brand: "qualcomm",
      silhouette: "mobile-soc",
      topText: "SNAPDRAGON",
      modelText,
      subTag: isLaptop ? "ORYON PC" : undefined,
      width: isLaptop ? 314 : 268,
      height: isLaptop ? 278 : 268,
      pcbColor: "#1b1c22",
      ihsColor: "#252730",
      accentColor: "#e62828",
      secondaryAccent: "#f59e0b",
      textColor: "#faf7f1",
      pinColor: "#d9a441",
    };
  }

  // =========================================================================
  // 4. MEDIATEK (DIMENSITY / HELIO)
  // =========================================================================
  if (/\b(mediatek|dimensity|helio)\b/.test(q)) {
    const isHelio = q.includes("helio");
    const numMatch = q.match(/\b([gp]?\d{2,4}\+?(?:\s*(?:ultra|max|pro))?)\b/);
    const modelText = numMatch
      ? numMatch[1].toUpperCase().replace(/\s+/g, " ")
      : isHelio
        ? "G99"
        : "9400";
    return {
      brand: "mediatek",
      silhouette: "mobile-soc",
      topText: isHelio ? "HELIO" : "DIMENSITY",
      modelText,
      width: 268,
      height: 268,
      pcbColor: "#1b1d24",
      ihsColor: "#262832",
      accentColor: "#f5a623",
      secondaryAccent: "#ef462b",
      textColor: "#faf7f1",
      pinColor: "#d9a441",
    };
  }

  // =========================================================================
  // 5. SAMSUNG EXYNOS
  // =========================================================================
  if (/\bexynos\b/.test(q)) {
    const num = q.match(/\b(\d{3,4})\b/);
    return {
      brand: "samsung",
      silhouette: "mobile-soc",
      topText: "EXYNOS",
      modelText: num ? num[1] : "2500",
      width: 268,
      height: 268,
      pcbColor: "#181d2b",
      ihsColor: "#22293d",
      accentColor: "#3868e8",
      secondaryAccent: "#6ea0ff",
      textColor: "#faf7f1",
      pinColor: "#cfd5de",
    };
  }

  // =========================================================================
  // 6. GOOGLE TENSOR (G1 - G5)
  // =========================================================================
  if (/\btensor\b/.test(q)) {
    const gen = q.match(/\bg([1-7])\b/);
    return {
      brand: "google",
      silhouette: "mobile-soc",
      topText: "TENSOR",
      modelText: gen ? `G${gen[1]}` : "G4",
      width: 268,
      height: 268,
      pcbColor: "#1b1d24",
      ihsColor: "#252832",
      accentColor: "#4285f4",
      textColor: "#faf7f1",
      pinColor: "#cfd5de",
      hasGoogleColors: true,
    };
  }

  // =========================================================================
  // 7. HUAWEI KIRIN
  // =========================================================================
  if (/\bkirin\b/.test(q)) {
    const num = q.match(/\b(\d{3,4}s?)\b/);
    return {
      brand: "huawei",
      silhouette: "mobile-soc",
      topText: "KIRIN",
      modelText: num ? num[1].toUpperCase() : "9020",
      width: 268,
      height: 268,
      pcbColor: "#1d1a1f",
      ihsColor: "#29232b",
      accentColor: "#cf0a2c",
      secondaryAccent: "#e0b354",
      textColor: "#faf7f1",
      pinColor: "#e0b354",
    };
  }

  // =========================================================================
  // 8. NVIDIA GRACE / TEGRA
  // =========================================================================
  if (/\b(grace|gb200|gh200)\b/.test(q)) {
    return {
      brand: "nvidia",
      silhouette: "hedt-monster",
      topText: "NVIDIA",
      modelText: q.includes("gb200") ? "GB200" : "GRACE CPU",
      subTag: "ARM NEOVERSE",
      width: 386,
      height: 238,
      pcbColor: "#1b3322",
      ihsColor: "#cfd4dc",
      accentColor: "#76b900",
      textColor: "#16161a",
      pinColor: "#d9a441",
      carrierRailColor: "#76b900",
    };
  }
  if (/\btegra\b/.test(q)) {
    const num = q.match(/\b([xk]\d|orin|thor)\b/);
    return {
      brand: "nvidia",
      silhouette: "mobile-soc",
      topText: "TEGRA",
      modelText: num ? num[1].toUpperCase() : "X1",
      width: 268,
      height: 268,
      pcbColor: "#1b261e",
      ihsColor: "#263329",
      accentColor: "#76b900",
      textColor: "#faf7f1",
      pinColor: "#d9a441",
    };
  }

  // =========================================================================
  // 9. ARM CORTEX / NEOVERSE & RISC-V & UNISOC
  // =========================================================================
  if (/\b(cortex|neoverse|arm\s*v[789]|arm1)\b/.test(q)) {
    const m = q.match(/\b(cortex\s*[amr x]\d+|neoverse\s*[nv]\d+|arm\s*v\d|arm1)\b/);
    return {
      brand: "arm",
      silhouette: "mobile-soc",
      topText: "ARM",
      modelText: m ? m[1].toUpperCase().replace(/\s+/g, " ") : "CORTEX",
      width: 268,
      height: 268,
      pcbColor: "#18242e",
      ihsColor: "#203342",
      accentColor: "#0091bd",
      secondaryAccent: "#48cae4",
      textColor: "#faf7f1",
      pinColor: "#cfd5de",
    };
  }
  if (/\brisc\s*v\b/.test(q)) {
    return {
      brand: "riscv",
      silhouette: "mobile-soc",
      topText: "OPEN ISA",
      modelText: "RISC-V",
      width: 268,
      height: 268,
      pcbColor: "#192542",
      ihsColor: "#23335c",
      accentColor: "#f5b82e",
      secondaryAccent: "#4e7cff",
      textColor: "#faf7f1",
      pinColor: "#f5b82e",
    };
  }
  if (/\bunisoc\b/.test(q)) {
    const m = q.match(/\b(t\d{3})\b/);
    return {
      brand: "arm",
      silhouette: "mobile-soc",
      topText: "UNISOC",
      modelText: m ? m[1].toUpperCase() : "T820",
      width: 268,
      height: 268,
      pcbColor: "#1d1b2e",
      ihsColor: "#2b2745",
      accentColor: "#7651d6",
      textColor: "#faf7f1",
      pinColor: "#cfd5de",
    };
  }

  // =========================================================================
  // 10. AMD CPUs (1975 -> 2026+)
  // =========================================================================
  // AMD Ryzen Threadripper (HEDT Monster w/ Iconic Orange Carrier Rail!)
  if (/\bthreadripper\b/.test(q)) {
    const num = q.match(/\b(\d{4}w?x?)\b/);
    return {
      brand: "amd",
      silhouette: "hedt-monster",
      topText: "THREADRIPPER",
      modelText: num ? num[1].toUpperCase() : "7980X",
      subTag: "HEDT",
      width: 394,
      height: 244,
      pcbColor: "#1f573a",
      ihsColor: "#d4d8df",
      accentColor: "#f26522",
      textColor: "#16161a",
      pinColor: "#d9a441",
      carrierRailColor: "#f26522",
    };
  }

  // AMD EPYC (Server Monster)
  if (/\bepyc\b/.test(q)) {
    const num = q.match(/\b(\d{4}[a-z]?)\b/);
    return {
      brand: "amd",
      silhouette: "hedt-monster",
      topText: "AMD EPYC",
      modelText: num ? num[1].toUpperCase() : "9965",
      subTag: "SERVER",
      width: 394,
      height: 244,
      pcbColor: "#1d4f38",
      ihsColor: "#d2d7de",
      accentColor: "#e62828",
      textColor: "#16161a",
      pinColor: "#d9a441",
      carrierRailColor: "#3a404d",
    };
  }

  // AMD Ryzen AM5 (7000 / 8000 / 9000 / 10000) — Iconic 8-Cutout "Octopus" IHS!
  const isLegacyAmd = /\b(fx|phenom|athlon|opteron|duron|sempron)\b/.test(q);
  const ryzenAm5 = q.match(/\b(?:ryzen\s*(?:[3579]|ai\s*[579])?\s*)?([789]\d{3}|10\d{3})(x3d|xt|x|g|f)?\b/);
  if (ryzenAm5 && !isLegacyAmd && (q.includes("ryzen") || q.includes("amd") || q.includes("x3d") || q.includes("am5"))) {
    const num = ryzenAm5[1];
    const suf = ryzenAm5[2]?.toUpperCase() ?? "";
    const isX3d = suf === "X3D";
    return {
      brand: "amd",
      silhouette: "amd-am5-octopus",
      topText: "RYZEN",
      modelText: `${num}${suf}`,
      subTag: isX3d ? "3D V-CACHE" : "AM5",
      width: 286,
      height: 286,
      pcbColor: "#236b4b",
      ihsColor: "#d6dbe3",
      accentColor: "#f26522",
      secondaryAccent: "#e62828",
      textColor: "#16161a",
      pinColor: "#e0b34c",
      hasX3dBadge: isX3d,
    };
  }

  // AMD Ryzen AM4 (1000 / 2000 / 3000 / 4000 / 5000) — Classic Square Silver IHS + Gold PGA Edge!
  const ryzenAm4 = q.match(/\b(?:ryzen\s*[3579]?\s*)?([1-5]\d{3})(x3d|xt|x|g|f)?\b/);
  if (ryzenAm4 && !isLegacyAmd && (q.includes("ryzen") || q.includes("amd") || q.includes("am4") || q.includes("x3d"))) {
    const num = ryzenAm4[1];
    const suf = ryzenAm4[2]?.toUpperCase() ?? "";
    const isX3d = suf === "X3D";
    return {
      brand: "amd",
      silhouette: "amd-am4-pga",
      topText: "RYZEN",
      modelText: `${num}${suf}`,
      subTag: isX3d ? "3D V-CACHE" : "AM4",
      width: 284,
      height: 284,
      pcbColor: "#256d49",
      ihsColor: "#d4d8df",
      accentColor: "#f26522",
      textColor: "#16161a",
      pinColor: "#e0b34c",
      hasX3dBadge: isX3d,
    };
  }

  // Generic "Ryzen" fallback -> AM5 Octopus
  if (/\bryzen\b/.test(q)) {
    return {
      brand: "amd",
      silhouette: "amd-am5-octopus",
      topText: "RYZEN",
      modelText: "AM5",
      width: 286,
      height: 286,
      pcbColor: "#236b4b",
      ihsColor: "#d6dbe3",
      accentColor: "#f26522",
      textColor: "#16161a",
      pinColor: "#e0b34c",
    };
  }

  // AMD FX / Phenom / Opteron / Athlon 64 (Classic Square IHS + PGA)
  if (/\b(fx\s*[4689]\d{3}|phenom|athlon\s*64|opteron)\b/.test(q)) {
    const fxNum = q.match(/\bfx\s*(\d{4})\b/);
    const isPhenom = q.includes("phenom");
    const isOpteron = q.includes("opteron");
    return {
      brand: "amd",
      silhouette: "amd-am4-pga",
      topText: "AMD",
      modelText: fxNum
        ? `FX-${fxNum[1]}`
        : isPhenom
          ? "PHENOM II"
          : isOpteron
            ? "OPTERON"
            : "ATHLON 64",
      width: 284,
      height: 284,
      pcbColor: "#22643d",
      ihsColor: "#cfd4dc",
      accentColor: "#e62828",
      textColor: "#16161a",
      pinColor: "#e0b34c",
    };
  }

  // AMD Athlon Slot A (1999 Black Cartridge!)
  if (/\bathlon\b/.test(q) && q.includes("slot")) {
    return {
      brand: "amd",
      silhouette: "slot-cartridge",
      topText: "AMD",
      modelText: "ATHLON",
      subTag: "SLOT A",
      width: 386,
      height: 196,
      pcbColor: "#1e2026",
      ihsColor: "#292c34",
      accentColor: "#24993f",
      textColor: "#faf7f1",
      pinColor: "#e0b34c",
    };
  }

  // AMD Athlon XP / Thunderbird / Duron / Sempron (1999-2004 Exposed Naked Silicon Die + 4 Foam Pads!)
  if (/\b(athlon(?:\s*xp|\s*thunderbird)?|duron|sempron)\b/.test(q)) {
    const label = q.includes("duron")
      ? "DURON"
      : q.includes("sempron")
        ? "SEMPRON"
        : "ATHLON XP";
    return {
      brand: "amd",
      silhouette: "exposed-die",
      topText: "AMD",
      modelText: label,
      width: 284,
      height: 284,
      pcbColor: q.includes("thunderbird") ? "#6e3e34" : "#2f7543",
      ihsColor: "#5c4d7d", // Iridescent bare silicon core
      accentColor: "#e62828",
      textColor: "#faf7f1",
      pinColor: "#e0b34c",
    };
  }

  // AMD Retro Ceramic PGA (Am386, Am486, K5, K6, K6-2, K6-III)
  if (/\b(am[234]86|amd\s*k[56]|k6\s*(?:2|3|iii)?|k5)\b/.test(q)) {
    const isK6 = q.includes("k6");
    const label = q.includes("k6 3") || q.includes("k6 iii")
      ? "K6-III"
      : q.includes("k6 2")
        ? "K6-2"
        : isK6
          ? "AMD K6"
          : q.includes("k5")
            ? "AMD K5"
            : q.includes("486")
              ? "Am486"
              : "Am386";
    return {
      brand: "amd",
      silhouette: "ceramic-pga",
      topText: "AMD",
      modelText: label,
      width: 286,
      height: 286,
      pcbColor: "#363842",
      ihsColor: isK6 ? "#d5dae2" : "#e0b34c",
      accentColor: "#24993f",
      textColor: "#16161a",
      pinColor: "#e0b34c",
      hasGoldLid: !isK6,
    };
  }

  // =========================================================================
  // 11. INTEL CPUs (1971 -> 2026+)
  // =========================================================================
  // Intel Xeon (Workstation / Server HEDT Slab)
  if (/\bxeon\b/.test(q)) {
    const num = q.match(/\b(w\s*\d{4}|[3568]\d{3}[a-z]?|platinum|gold|6)\b/);
    return {
      brand: "intel",
      silhouette: "hedt-monster",
      topText: "INTEL XEON",
      modelText: num ? num[1].toUpperCase().replace(/\s+/g, "-") : "PLATINUM",
      subTag: "SERVER",
      width: 386,
      height: 240,
      pcbColor: "#1d606c",
      ihsColor: "#d5dae2",
      accentColor: "#0071c5",
      textColor: "#16161a",
      pinColor: "#d9a441",
      carrierRailColor: "#0071c5",
    };
  }

  // Intel Core Ultra (Meteor Lake / Arrow Lake / Panther Lake — Tall LGA 1851!)
  const coreUltra = q.match(/\b(?:core\s*)?ultra\s*([579])(?:\s*(\d{3}[a-z]{0,2}))?\b/);
  if (coreUltra) {
    const tier = coreUltra[1];
    const sku = coreUltra[2]?.toUpperCase() ?? "";
    return {
      brand: "intel",
      silhouette: "intel-rect-lga",
      topText: `CORE ULTRA ${tier}`,
      modelText: sku || "SERIES 2",
      subTag: "LGA 1851",
      width: 256,
      height: 316,
      pcbColor: "#1c6773",
      ihsColor: "#d6dbe3",
      accentColor: "#0071c5",
      secondaryAccent: "#00c7fd",
      textColor: "#16161a",
      pinColor: "#e0b34c",
    };
  }

  // Intel Core i3/i5/i7/i9 — 12th/13th/14th Gen Tall LGA 1700 vs 1st–11th Gen Square IHS!
  const intelCore = q.match(/\b(?:core\s*)?(i[3579])(?:\s*(\d{3,5}[a-z]{0,2}))?\b/);
  if (intelCore) {
    const tier = intelCore[1].toUpperCase();
    const sku = intelCore[2]?.toUpperCase() ?? "";
    const genNum = sku ? parseInt(sku.replace(/[A-Z]+$/, ""), 10) : 14900;
    const isTallLga1700 = !sku || genNum >= 12000;
    return isTallLga1700
      ? {
          brand: "intel",
          silhouette: "intel-rect-lga",
          topText: `CORE ${tier}`,
          modelText: sku || "14900K",
          subTag: "LGA 1700",
          width: 256,
          height: 316,
          pcbColor: "#1d6870",
          ihsColor: "#d5dae2",
          accentColor: "#0071c5",
          textColor: "#16161a",
          pinColor: "#e0b34c",
        }
      : {
          brand: "intel",
          silhouette: "intel-square-ihs",
          topText: `CORE ${tier}`,
          modelText: sku,
          width: 284,
          height: 284,
          pcbColor: "#236e5b",
          ihsColor: "#d4d8df",
          accentColor: "#0071c5",
          textColor: "#16161a",
          pinColor: "#e0b34c",
        };
  }

  // Intel Core 2 Duo / Quad, Pentium 4 / D / Gold, Celeron (Classic Square Winged IHS)
  if (/\b(core\s*2(?:\s*(?:duo|quad|extreme))?|pentium\s*(?:4|d|gold)|celeron)\b/.test(q)) {
    const label = q.includes("quad")
      ? "CORE 2 QUAD"
      : q.includes("core 2")
        ? "CORE 2 DUO"
        : q.includes("pentium 4")
          ? "PENTIUM 4"
          : q.includes("pentium d")
            ? "PENTIUM D"
            : q.includes("celeron")
              ? "CELERON"
              : "PENTIUM";
    return {
      brand: "intel",
      silhouette: "intel-square-ihs",
      topText: "INTEL",
      modelText: label,
      width: 284,
      height: 284,
      pcbColor: "#257054",
      ihsColor: "#d2d6de",
      accentColor: "#0071c5",
      textColor: "#16161a",
      pinColor: "#e0b34c",
    };
  }

  // Intel Pentium II (and Slot 1 Pentium III) — Iconic Black Slot 1 Cartridge!
  if (/\bpentium\s*(?:ii|2)\b/.test(q) || (/\bpentium\s*(?:iii|3)\b/.test(q) && q.includes("slot"))) {
    return {
      brand: "intel",
      silhouette: "slot-cartridge",
      topText: "INTEL",
      modelText: q.includes("iii") || q.includes("3") ? "PENTIUM III" : "PENTIUM II",
      subTag: "SLOT 1",
      width: 386,
      height: 196,
      pcbColor: "#1e2026",
      ihsColor: "#2a2d36",
      accentColor: "#0071c5",
      textColor: "#faf7f1",
      pinColor: "#e0b34c",
    };
  }

  // Intel Pentium III (Socket 370 Exposed Naked Silicon Die!)
  if (/\bpentium\s*(?:iii|3)\b/.test(q)) {
    return {
      brand: "intel",
      silhouette: "exposed-die",
      topText: "INTEL",
      modelText: "PENTIUM III",
      width: 284,
      height: 284,
      pcbColor: "#2a7548",
      ihsColor: "#4d5e8c",
      accentColor: "#0071c5",
      textColor: "#faf7f1",
      pinColor: "#e0b34c",
    };
  }

  // Intel 286 / 386 / 486 / Pentium 1 / Pentium MMX / Pentium Pro — Retro Ceramic PGA + Gold Cap!
  if (/\b(?:intel\s*)?(i?[234]86(?:\s*(?:dx|sx))?|80[234]86|pentium(?:\s*(?:1|i|p5|mmx|pro))?)\b/.test(q)) {
    const isPro = q.includes("pro");
    const label = isPro
      ? "PENTIUM PRO"
      : q.includes("mmx")
        ? "PENTIUM MMX"
        : q.includes("pentium")
          ? "PENTIUM"
          : q.includes("486")
            ? "i486 DX"
            : q.includes("386")
              ? "i386 DX"
              : "i286";
    return {
      brand: "intel",
      silhouette: "ceramic-pga",
      topText: "INTEL",
      modelText: label,
      width: isPro ? 320 : 286,
      height: 286,
      pcbColor: isPro ? "#4f4359" : "#4a4354",
      ihsColor: "#e2b84f",
      accentColor: "#0071c5",
      textColor: "#16161a",
      pinColor: "#e2b84f",
      hasGoldLid: true,
    };
  }

  // Intel 4004 / 4040 / 8008 / 8080 / 8086 / 8088 — 1971-1981 Legendary DIP Ceramic!
  const intelDip = q.match(/\b(?:intel\s*)?(?:i)?(4004|4040|8008|8080|8086|8088)\b/);
  if (intelDip) {
    const code = intelDip[1];
    const is4004 = code === "4004" || code === "4040";
    return {
      brand: "intel",
      silhouette: "dip-ceramic",
      topText: "INTEL",
      modelText: code,
      width: is4004 ? 344 : 384,
      height: 174,
      pcbColor: is4004 ? "#e6e0d4" : "#3a3642",
      ihsColor: is4004 ? "#e2b84f" : "#d9b04c",
      accentColor: "#e2b84f",
      textColor: is4004 ? "#16161a" : "#faf7f1",
      pinColor: "#e2b84f",
      hasGoldLid: true,
    };
  }

  return null;
}

/**
 * Main entry used by CartoonChip: resolves `model` (or `label` when it matches
 * a known CPU series) into a series-accurate package design, or falls back to
 * the classic colorful square chip for conceptual labels like "AI" or "CLOUD".
 */
export function resolveCpuSpec(
  modelOrLabel?: string,
  fallbackFill: string = COLORS.aiPurple,
  fallbackText: string = COLORS.white
): CpuDesignSpec {
  const matched = matchCpuModel(modelOrLabel);
  if (matched) {
    return matched;
  }
  return {
    brand: "generic",
    silhouette: "generic-chip",
    topText: "",
    modelText: modelOrLabel ?? "CHIP",
    width: 260,
    height: 260,
    pcbColor: fallbackFill,
    ihsColor: fallbackFill,
    accentColor: fallbackFill,
    textColor: fallbackText,
    pinColor: COLORS.ink,
  };
}
