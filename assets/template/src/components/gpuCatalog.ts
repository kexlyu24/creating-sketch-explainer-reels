import { COLORS } from "../theme";

export type GpuBrand = "nvidia" | "amd" | "intel" | "generic";

/**
 * Distinct real-world GPU physical design archetypes (1995 -> 2026)
 * rendered in 2D hand-drawn TEK101 graph-paper ink style.
 */
export type GpuSilhouette =
  | "retro-pcb"          // 1995-2004: Exposed green/red/blue PCB, VRAM chips, tiny center fan/heatsink, AGP notch
  | "mini-single"        // Compact low-profile / entry single-fan or passive heatsink (GT 710, GT 1030, A310, RX 6400)
  | "classic-blower"     // 2003-2012: Rectangular shroud + right-side radial blower + top stripe (FX 5800, 8800 GTX, GTX 480, HD 5870/7970)
  | "gtx-nvttm"          // 2013-2018: Brushed silver angular shroud + clear heatsink window + green GTX strip + blower (GTX 780/980/1080 Ti)
  | "compact-dual"       // Sleek modern compact dual-fan shroud (GTX 1660, RTX 3050/3060, RTX 4060, RTX 5060, RX 580)
  | "rtx20-stove"        // 2018-2020: Rounded silver/gold outer frame + glossy black center bridge + 2 huge axial fans (RTX 2060-2080 Ti, Titan RTX)
  | "rtx30-hourglass"    // 2020-2022: Signature silver/titanium X-frame hourglass + exposed V-fins (3060 Ti/3070 dual-fan & 3080/3090 flow-through)
  | "rtx40-flow"         // 2022-2024: Sculpted thick rounded gunmetal/black X-band flow-through FE (4060 Ti/4070/4070 Super/4080/4090)
  | "rtx50-double-flow"  // 2025-2026: Ultra-sleek 2-slot rounded capsule dark gunmetal double flow-through + white corner V-LEDs (RTX 5070/5080/5090)
  | "amd-r9-vega"        // 2013-2019: Angular black/silver monolith with red racing slashes (R9 290X) or glowing red corner R cube (Vega/Radeon VII)
  | "amd-rdna1-dent"     // 2019: Ribbed gunmetal shroud with iconic diagonal "dent" crease + blower (RX 5700 / 5700 XT)
  | "amd-rdna2"          // 2020-2022: Brushed silver bezel + red perimeter pinstripe + matte black interior + red R hubs (RX 6600-6950 XT)
  | "amd-rdna3"          // 2022-2024: Stealth matte-black slab + 3 crimson /// fin hash marks + white center-fan LED bars (RX 7600-7900 XTX)
  | "amd-rdna4"          // 2025-2026: Sculpted matte-black/gunmetal cyber-bevel shroud + glowing crimson top slash (RX 9060-9070 XT)
  | "intel-dg1"          // 2020: Compact white geometric shroud + Intel blue diagonal slash + single fan (Iris Xe DG1)
  | "intel-arc-a"        // 2022-2023: Soft-touch rounded matte-black LE + glowing cyan-violet or chrome perimeter ring (Arc A380-A770)
  | "intel-arc-b"        // 2024-2026: Sharp minimalist stealth-black Battlemage/Celestial LE + metallic fan rings + ice-blue top bar (Arc B570/B580/C-series)
  | "generic-triple"     // Fallback triple-fan card
  | "generic-dual";      // Fallback dual-fan card

export interface GpuDesignSpec {
  brand: GpuBrand;
  silhouette: GpuSilhouette;
  /** Short crisp badge printed on the shroud, e.g. "RTX 4060", "RX 7900 XTX", "ARC B580" */
  badge: string;
  /** Top-edge brand strip label, e.g. "GEFORCE RTX", "RADEON", "INTEL ARC" */
  topStripText?: string;
  width: number;
  height: number;
  fanCount: 0 | 1 | 2 | 3;
  fanStyle: "axial" | "blower" | "passive";
  connector: "agp" | "pcie";
  bodyFill: string;
  secondaryFill: string;
  frameColor: string;
  accentColor: string;
  fanRingColor: string;
  hubColor: string;
  pcbColor: string;
  /** Visual feature flags */
  hasWindow?: boolean;
  hasVents?: boolean;
  hasRedCube?: boolean;
  hasDent?: boolean;
  hasRgbRing?: boolean;
  hasWhiteCornerLeds?: boolean;
  hasRedHashMarks?: boolean;
  hasFlowThroughV?: boolean;
  hasTopHeatpipe?: boolean;
  isStealthBlack?: boolean;
  isFlagshipThick?: boolean;
}

const cleanQuery = (raw: string): string =>
  raw
    .toLowerCase()
    .replace(/[_/]+/g, " ")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const formatBadge = (raw: string, fallback: string): string => {
  const cleaned = raw
    .replace(/nvidia|geforce|amd|ati|intel/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
  if (!cleaned || cleaned.length > 14) {
    return fallback;
  }
  return cleaned;
};

/**
 * Resolves any GPU model string (e.g. "rtx 4060", "GTX 1080 Ti", "RX 7900 XTX",
 * "Radeon 9800 Pro", "Intel Arc B580", "i740") into a series-accurate design spec.
 * Returns null if the string doesn't match a known GPU model.
 */
export function matchGpuModel(rawModel?: string): GpuDesignSpec | null {
  if (!rawModel || !rawModel.trim()) {
    return null;
  }
  const q = cleanQuery(rawModel);

  // =========================================================================
  // 1. INTEL GPUs (1998 -> 2026+)
  // =========================================================================
  // Intel i740 (1998) - Retro AGP blue PCB + passive silver heatsink
  if (/\b(i740|intel\s*740)\b/.test(q)) {
    return {
      brand: "intel",
      silhouette: "retro-pcb",
      badge: "i740",
      topStripText: "INTEL 740",
      width: 450,
      height: 174,
      fanCount: 0,
      fanStyle: "passive",
      connector: "agp",
      bodyFill: "#1f5f99",
      secondaryFill: "#c9d2dc",
      frameColor: "#d9e1ea",
      accentColor: "#0071c5",
      fanRingColor: COLORS.ink,
      hubColor: "#c9d2dc",
      pcbColor: "#1f5f99",
    };
  }

  // Intel Iris Xe DG1 (2020-2021)
  if (/\b(dg1|iris\s*xe)\b/.test(q)) {
    return {
      brand: "intel",
      silhouette: "intel-dg1",
      badge: "IRIS Xe",
      topStripText: "INTEL Xe",
      width: 410,
      height: 184,
      fanCount: 1,
      fanStyle: "axial",
      connector: "pcie",
      bodyFill: "#eff3f9",
      secondaryFill: "#d5e4f7",
      frameColor: "#0071c5",
      accentColor: "#0071c5",
      fanRingColor: "#0071c5",
      hubColor: "#0071c5",
      pcbColor: "#263240",
    };
  }

  // Intel Arc Celestial C-series (2026+)
  const arcC = q.match(/\b(?:arc\s*)?c\s*(3\d0|5\d0|7\d0|9\d0)\b/);
  if (arcC && (q.includes("arc") || q.includes("intel") || q.includes("celestial"))) {
    const num = parseInt(arcC[1], 10);
    const isTriple = num >= 700;
    return {
      brand: "intel",
      silhouette: "intel-arc-b",
      badge: `ARC C${arcC[1]}`,
      topStripText: "INTEL ARC",
      width: isTriple ? 550 : 510,
      height: isTriple ? 214 : 202,
      fanCount: isTriple ? 3 : 2,
      fanStyle: "axial",
      connector: "pcie",
      bodyFill: "#1b1f2a",
      secondaryFill: "#2a3142",
      frameColor: "#00b4ff",
      accentColor: "#00c7fd",
      fanRingColor: "#6372ff",
      hubColor: "#00b4ff",
      pcbColor: "#181a20",
      hasRgbRing: true,
    };
  }

  // Intel Arc Battlemage B-series (B570, B580, B770, etc. — 2024-2026)
  const arcB = q.match(/\b(?:arc\s*)?b\s*(3\d0|5\d0|7\d0)\b/);
  if (arcB || q.includes("battlemage")) {
    const numStr = arcB ? arcB[1] : "580";
    const num = parseInt(numStr, 10);
    const isTriple = num >= 700;
    const isMini = num < 400;
    return {
      brand: "intel",
      silhouette: isMini ? "mini-single" : "intel-arc-b",
      badge: `ARC B${numStr}`,
      topStripText: "INTEL ARC",
      width: isMini ? 390 : isTriple ? 545 : 510,
      height: isMini ? 180 : 204,
      fanCount: isMini ? 1 : isTriple ? 3 : 2,
      fanStyle: "axial",
      connector: "pcie",
      bodyFill: "#1d2028",
      secondaryFill: "#2e3340",
      frameColor: "#8f98a8",
      accentColor: "#00c7fd",
      fanRingColor: "#8f98a8",
      hubColor: "#2e3340",
      pcbColor: "#1a1c22",
    };
  }

  // Intel Arc Alchemist A-series (A310, A380, A580, A750, A770 — 2022-2023)
  const arcA = q.match(/\b(?:arc\s*)?a\s*(310|380|580|750|770)\b/);
  if (arcA || q.includes("alchemist") || (q.includes("intel") && q.includes("arc"))) {
    const numStr = arcA ? arcA[1] : "770";
    const num = parseInt(numStr, 10);
    const isSingle = num <= 380;
    const isA770 = num >= 770;
    return {
      brand: "intel",
      silhouette: isSingle ? "mini-single" : "intel-arc-a",
      badge: `ARC A${numStr}`,
      topStripText: "INTEL ARC",
      width: isSingle ? 385 : 515,
      height: isSingle ? 182 : 206,
      fanCount: isSingle ? 1 : 2,
      fanStyle: "axial",
      connector: "pcie",
      bodyFill: "#22252d",
      secondaryFill: "#323743",
      frameColor: isA770 ? "#00b8ff" : "#a8b1bf",
      accentColor: isA770 ? "#00b8ff" : "#3a86ff",
      fanRingColor: isA770 ? "#7c5cff" : "#788090",
      hubColor: "#2e3340",
      pcbColor: "#1b1d24",
      hasRgbRing: isA770,
    };
  }

  // =========================================================================
  // 2. NVIDIA GPUs (1995 -> 2026+)
  // =========================================================================
  // RTX 50-Series (Blackwell, 2025-2026): RTX 5050, 5060, 5060 Ti, 5070, 5070 Ti, 5080, 5090 (and future 60xx)
  const rtx50 = q.match(/\b(?:rtx\s*)?([56]0[5-9]0)(?:\s*(ti|super|d))?\b/);
  if (rtx50 && (q.includes("rtx") || q.includes("nvidia") || q.includes("geforce") || /^[56]0[5-9]0/.test(q))) {
    const num = parseInt(rtx50[1], 10);
    const suffix = rtx50[2] ? ` ${rtx50[2].toUpperCase()}` : "";
    const isEntry = num % 100 <= 60;
    const isFlagship = num % 100 >= 90;
    if (isEntry) {
      return {
        brand: "nvidia",
        silhouette: "compact-dual",
        badge: `RTX ${rtx50[1]}${suffix}`,
        topStripText: "GEFORCE RTX",
        width: 480,
        height: 196,
        fanCount: 2,
        fanStyle: "axial",
        connector: "pcie",
        bodyFill: "#252932",
        secondaryFill: "#3b414f",
        frameColor: "#78808f",
        accentColor: "#76b900",
        fanRingColor: "#636a78",
        hubColor: "#333845",
        pcbColor: "#1a1d24",
        hasWhiteCornerLeds: true,
      };
    }
    return {
      brand: "nvidia",
      silhouette: "rtx50-double-flow",
      badge: `RTX ${rtx50[1]}${suffix}`,
      topStripText: "GEFORCE RTX",
      width: isFlagship ? 560 : 535,
      height: isFlagship ? 218 : 206,
      fanCount: 2,
      fanStyle: "axial",
      connector: "pcie",
      bodyFill: "#262930",
      secondaryFill: "#3c404a",
      frameColor: "#696e7a",
      accentColor: "#eef2f7",
      fanRingColor: "#505561",
      hubColor: "#363a44",
      pcbColor: "#181a20",
      hasWhiteCornerLeds: true,
      hasFlowThroughV: true,
      isFlagshipThick: isFlagship,
    };
  }

  // RTX 40-Series (Ada Lovelace, 2022-2024): RTX 4060, 4060 Ti, 4070, 4070 Super, 4070 Ti, 4080, 4080 Super, 4090
  const rtx40 = q.match(/\b(?:rtx\s*)?(40[5-9]0)(?:\s*(ti\s*super|ti|super|d))?\b/);
  if (rtx40 && (q.includes("rtx") || q.includes("nvidia") || q.includes("geforce") || /^40[5-9]0/.test(q))) {
    const num = parseInt(rtx40[1], 10);
    const suffixRaw = rtx40[2]?.replace(/\s+/g, " ").trim().toUpperCase() ?? "";
    const suffix = suffixRaw ? ` ${suffixRaw}` : "";
    const isSuper = suffixRaw.includes("SUPER");
    const is4060Base = num <= 4060 && !suffixRaw.includes("TI");
    const isChonky = num >= 4080;

    // RTX 4060 (no official FE — iconic compact matte charcoal/silver dual-fan AIB!)
    if (is4060Base) {
      return {
        brand: "nvidia",
        silhouette: "compact-dual",
        badge: `RTX ${rtx40[1]}`,
        topStripText: "GEFORCE RTX",
        width: 472,
        height: 194,
        fanCount: 2,
        fanStyle: "axial",
        connector: "pcie",
        bodyFill: "#2a2e38",
        secondaryFill: "#464c5a",
        frameColor: "#b8bec9",
        accentColor: "#76b900",
        fanRingColor: "#6c7382",
        hubColor: "#3a3f4b",
        pcbColor: "#1b1e24",
      };
    }

    // RTX 4060 Ti / 4070 / 4070 Super / 4070 Ti (sleek FE hourglass — stealth all-black for Super!)
    if (!isChonky) {
      return {
        brand: "nvidia",
        silhouette: "rtx40-flow",
        badge: `RTX ${rtx40[1]}${suffix}`,
        topStripText: "GEFORCE RTX",
        width: 520,
        height: 208,
        fanCount: 2,
        fanStyle: "axial",
        connector: "pcie",
        bodyFill: "#1e2026",
        secondaryFill: isSuper ? "#2c303a" : "#444854",
        frameColor: isSuper ? "#393d48" : "#9aa1ae",
        accentColor: "#76b900",
        fanRingColor: isSuper ? "#393d48" : "#8b92a0",
        hubColor: "#2d313b",
        pcbColor: "#181a20",
        hasFlowThroughV: false,
        isStealthBlack: isSuper,
      };
    }

    // RTX 4080 / 4080 Super / 4090 (MASSIVE 3.5-slot rounded gunmetal/champagne FE brick with single front fan + huge exposed V-fins!)
    return {
      brand: "nvidia",
      silhouette: "rtx40-flow",
      badge: `RTX ${rtx40[1]}${suffix}`,
      topStripText: "GEFORCE RTX",
      width: num >= 4090 ? 570 : 550,
      height: num >= 4090 ? 242 : 232,
      fanCount: 1,
      fanStyle: "axial",
      connector: "pcie",
      bodyFill: "#1b1d23",
      secondaryFill: isSuper ? "#2a2e36" : "#3a3e48",
      frameColor: isSuper ? "#3b3f4a" : "#8b857e",
      accentColor: "#76b900",
      fanRingColor: isSuper ? "#3b3f4a" : "#8b857e",
      hubColor: "#2d3038",
      pcbColor: "#16181d",
      hasFlowThroughV: true,
      isStealthBlack: isSuper,
      isFlagshipThick: true,
    };
  }

  // RTX 30-Series (Ampere, 2020-2022): RTX 3050, 3060, 3060 Ti, 3070, 3070 Ti, 3080, 3080 Ti, 3090, 3090 Ti
  const rtx30 = q.match(/\b(?:rtx\s*)?(30[5-9]0)(?:\s*(ti))?\b/);
  if (rtx30 && (q.includes("rtx") || q.includes("nvidia") || q.includes("geforce") || /^30[5-9]0/.test(q))) {
    const num = parseInt(rtx30[1], 10);
    const suffix = rtx30[2] ? " TI" : "";
    if (num <= 3060 && !suffix) {
      return {
        brand: "nvidia",
        silhouette: "compact-dual",
        badge: `RTX ${rtx30[1]}`,
        topStripText: "GEFORCE RTX",
        width: 478,
        height: 196,
        fanCount: 2,
        fanStyle: "axial",
        connector: "pcie",
        bodyFill: "#2c3038",
        secondaryFill: "#474c57",
        frameColor: "#aeb4bf",
        accentColor: "#76b900",
        fanRingColor: "#6e7480",
        hubColor: "#393d47",
        pcbColor: "#1b1d23",
      };
    }
    const isFlowThrough = num >= 3080;
    const is3090 = num >= 3090;
    return {
      brand: "nvidia",
      silhouette: "rtx30-hourglass",
      badge: `RTX ${rtx30[1]}${suffix}`,
      topStripText: "GEFORCE RTX",
      width: is3090 ? 565 : isFlowThrough ? 545 : 515,
      height: is3090 ? 236 : isFlowThrough ? 218 : 206,
      fanCount: isFlowThrough ? 1 : 2,
      fanStyle: "axial",
      connector: "pcie",
      bodyFill: "#1d1f25",
      secondaryFill: "#333740",
      frameColor: isFlowThrough ? "#7a808c" : "#c7ccd4",
      accentColor: "#76b900",
      fanRingColor: isFlowThrough ? "#7a808c" : "#c7ccd4",
      hubColor: "#333740",
      pcbColor: "#181a20",
      hasFlowThroughV: isFlowThrough,
      isFlagshipThick: is3090,
    };
  }

  // RTX 20-Series (Turing "Gas Stove" FE, 2018-2020) & Titan RTX
  const rtx20 = q.match(/\b(?:rtx\s*)?(20[6-8]0)(?:\s*(ti|super))?\b/);
  if (rtx20 || /\btitan\s*rtx\b/.test(q)) {
    const isTitanRtx = /\btitan\s*rtx\b/.test(q);
    const badge = isTitanRtx
      ? "TITAN RTX"
      : `RTX ${rtx20![1]}${rtx20![2] ? ` ${rtx20![2].toUpperCase()}` : ""}`;
    return {
      brand: "nvidia",
      silhouette: "rtx20-stove",
      badge,
      topStripText: isTitanRtx ? "TITAN RTX" : "GEFORCE RTX",
      width: 530,
      height: 208,
      fanCount: 2,
      fanStyle: "axial",
      connector: "pcie",
      bodyFill: "#20232a",
      secondaryFill: isTitanRtx ? "#d8a84a" : "#d4d8df",
      frameColor: isTitanRtx ? "#e0b354" : "#d4d8df",
      accentColor: isTitanRtx ? "#e0b354" : "#76b900",
      fanRingColor: isTitanRtx ? "#d8a84a" : "#bfc5cf",
      hubColor: isTitanRtx ? "#d8a84a" : "#d4d8df",
      pcbColor: "#1a1d23",
    };
  }

  // GTX 16-Series (Turing non-RTX, 2019): GTX 1630, 1650, 1660, 1660 Super, 1660 Ti
  const gtx16 = q.match(/\b(?:gtx\s*)?(16[356]0)(?:\s*(ti|super))?\b/);
  if (gtx16) {
    const num = parseInt(gtx16[1], 10);
    const suffix = gtx16[2] ? ` ${gtx16[2].toUpperCase()}` : "";
    const isMini = num <= 1630;
    return {
      brand: "nvidia",
      silhouette: isMini ? "mini-single" : "compact-dual",
      badge: `GTX ${gtx16[1]}${suffix}`,
      topStripText: "GEFORCE GTX",
      width: isMini ? 380 : 475,
      height: isMini ? 178 : 194,
      fanCount: isMini ? 1 : 2,
      fanStyle: "axial",
      connector: "pcie",
      bodyFill: "#2d313a",
      secondaryFill: "#4a505e",
      frameColor: "#9da4b2",
      accentColor: "#76b900",
      fanRingColor: "#727887",
      hubColor: "#3c414d",
      pcbColor: "#1d2026",
    };
  }

  // Budget NVIDIA GT series (GT 210, 610, 710, 730, 740, 1030, GTX 750 Ti, GTX 1050)
  const gtLow = q.match(/\b(gt\s*(?:210|220|240|430|440|520|610|630|640|710|720|730|740|1030)|gtx\s*(?:750|1050)(?:\s*ti)?)\b/);
  if (gtLow) {
    const isPassive = /\b(210|710|1030)\b/.test(q);
    return {
      brand: "nvidia",
      silhouette: "mini-single",
      badge: gtLow[1].toUpperCase().replace(/\s+/g, " "),
      topStripText: q.includes("gtx") ? "GEFORCE GTX" : "GEFORCE GT",
      width: isPassive ? 345 : 390,
      height: isPassive ? 162 : 178,
      fanCount: isPassive ? 0 : 1,
      fanStyle: isPassive ? "passive" : "axial",
      connector: "pcie",
      bodyFill: isPassive ? "#23262e" : "#2b2f38",
      secondaryFill: "#8c93a0",
      frameColor: "#76b900",
      accentColor: "#76b900",
      fanRingColor: "#76b900",
      hubColor: "#424854",
      pcbColor: "#1f5a30",
    };
  }

  // GTX 700 / 900 / 1000 & Titan X/Xp/Black — Legendary Brushed-Silver NVTTM Blower (2013-2018)
  const gtxNvttm = q.match(/\b(?:gtx\s*)?(7[678]0|9[5678]0|10[678]0)(?:\s*(ti))?\b/);
  if (gtxNvttm || /\btitan\b/.test(q)) {
    const isTitan = /\btitan\b/.test(q);
    const isBlackTitan = isTitan && /\b(x|xp|black|v)\b/.test(q);
    const isGoldTitanV = /\btitan\s*v\b/.test(q);
    const badge = isTitan
      ? formatBadge(rawModel, "TITAN X")
      : `GTX ${gtxNvttm![1]}${gtxNvttm![2] ? " TI" : ""}`;
    return {
      brand: "nvidia",
      silhouette: "gtx-nvttm",
      badge,
      topStripText: isTitan ? badge : "GEFORCE GTX",
      width: 535,
      height: 204,
      fanCount: 1,
      fanStyle: "blower",
      connector: "pcie",
      bodyFill: isGoldTitanV ? "#c9a252" : isBlackTitan ? "#2b2e36" : "#cfd4dc",
      secondaryFill: isBlackTitan ? "#1d1f25" : "#434854",
      frameColor: isGoldTitanV ? "#dfc074" : isBlackTitan ? "#4f5460" : "#e5e8ee",
      accentColor: "#76b900",
      fanRingColor: "#333740",
      hubColor: "#484d59",
      pcbColor: "#1c2026",
      hasWindow: true,
    };
  }

  // GTX 400 / 500 / 600 & Classic Blower Era (FX 5800, 6800, 7800, 7900, 8800 GTX, 9800 GTX, GTX 260-295, GTX 460-690)
  const nvClassic = q.match(/\b(?:(?:geforce|gtx|gts|fx)\s*)?(5[2689]00|6[68]00|7[689]00|8[68]00|9[68]00|2[6789]0|4[678]0|5[56789]0|6[56789]0)(?:\s*(gtx|gt|gts|ultra|ti|xt))?\b/);
  if (nvClassic && (q.includes("gtx") || q.includes("gts") || q.includes("fx") || q.includes("geforce") || q.includes("nvidia"))) {
    const isFx = q.includes("fx") || /^5[2689]00$/.test(nvClassic[1]);
    const isFermi = /^4[678]0$/.test(nvClassic[1]);
    const badge = formatBadge(rawModel, `GTX ${nvClassic[1]}`);
    return {
      brand: "nvidia",
      silhouette: "classic-blower",
      badge,
      topStripText: "GEFORCE",
      width: 515,
      height: 196,
      fanCount: 1,
      fanStyle: "blower",
      connector: isFx ? "agp" : "pcie",
      bodyFill: isFx ? "#4e5662" : "#262930",
      secondaryFill: isFermi ? "#9098a6" : "#3b414c",
      frameColor: "#76b900",
      accentColor: "#76b900",
      fanRingColor: "#76b900",
      hubColor: "#4c525e",
      pcbColor: "#246e37",
      hasVents: isFermi,
      hasTopHeatpipe: isFx,
    };
  }

  // Earliest NVIDIA Retro Exposed Green PCB (NV1, RIVA 128, TNT, TNT2, GeForce 256, GeForce 2/3/4)
  if (/\b(nv1|riva|tnt2?|geforce\s*(?:256|2|3|4)|gf\s*(?:256|2|3|4)|mx\s*4[04]0|ti\s*4[246]00)\b/.test(q)) {
    const gfMatch = q.match(/\b(?:geforce|gf)\s*(256|[234](?:\s*(?:ti|mx|gts))?)\b/);
    const badge = gfMatch
      ? `GF ${gfMatch[1].toUpperCase().replace(/\s+/g, " ")}`
      : formatBadge(rawModel, "GF 256");
    return {
      brand: "nvidia",
      silhouette: "retro-pcb",
      badge,
      topStripText: "NVIDIA",
      width: 455,
      height: 176,
      fanCount: 1,
      fanStyle: "axial",
      connector: "agp",
      bodyFill: "#2b7a3d",
      secondaryFill: "#d2d6de",
      frameColor: "#76b900",
      accentColor: "#76b900",
      fanRingColor: "#2a2d34",
      hubColor: "#76b900",
      pcbColor: "#2b7a3d",
    };
  }

  // =========================================================================
  // 3. AMD / ATI GPUs (1996 -> 2026+)
  // =========================================================================
  // Radeon RX 9000 Series (RDNA 4, 2025-2026): RX 9060, 9060 XT, 9070, 9070 XT
  const rx9000 = q.match(/\b(?:rx\s*)?(90[5-9]0)(?:\s*(xt|gre|xtx))?\b/);
  if (rx9000 && (q.includes("rx") || q.includes("radeon") || q.includes("amd") || /^90[67]0/.test(q))) {
    const num = parseInt(rx9000[1], 10);
    const suffix = rx9000[2] ? ` ${rx9000[2].toUpperCase()}` : "";
    const isTriple = num >= 9070;
    return {
      brand: "amd",
      silhouette: "amd-rdna4",
      badge: `RX ${rx9000[1]}${suffix}`,
      topStripText: "RADEON",
      width: isTriple ? 555 : 495,
      height: isTriple ? 214 : 200,
      fanCount: isTriple ? 3 : 2,
      fanStyle: "axial",
      connector: "pcie",
      bodyFill: "#1c1e24",
      secondaryFill: "#353944",
      frameColor: "#e62828",
      accentColor: "#e62828",
      fanRingColor: "#505563",
      hubColor: "#e62828",
      pcbColor: "#17191e",
    };
  }

  // Radeon RX 7000 Series (RDNA 3, 2022-2024): RX 7600, 7600 XT, 7700 XT, 7800 XT, 7900 GRE/XT/XTX
  const rx7000 = q.match(/\b(?:rx\s*)?(7[5-9]00)(?:\s*(xtx|xt|gre))?\b/);
  if (rx7000 && !q.includes("hd") && (q.includes("rx") || q.includes("radeon") || q.includes("amd") || /^7[6789]00/.test(q))) {
    const num = parseInt(rx7000[1], 10);
    const suffix = rx7000[2] ? ` ${rx7000[2].toUpperCase()}` : "";
    const isTriple = num >= 7900;
    return {
      brand: "amd",
      silhouette: "amd-rdna3",
      badge: `RX ${rx7000[1]}${suffix}`,
      topStripText: "RADEON",
      width: isTriple ? 555 : 500,
      height: isTriple ? 214 : 200,
      fanCount: isTriple ? 3 : 2,
      fanStyle: "axial",
      connector: "pcie",
      bodyFill: "#1b1d22",
      secondaryFill: "#2d313a",
      frameColor: "#3e434f",
      accentColor: "#e62828",
      fanRingColor: "#3a3f4b",
      hubColor: "#2a2d35",
      pcbColor: "#15171c",
      hasRedHashMarks: true,
      hasWhiteCornerLeds: isTriple,
    };
  }

  // Radeon RX 6000 Series (RDNA 2, 2020-2022): RX 6400, 6500 XT, 6600, 6600 XT, 6650 XT, 6700 XT, 6750 XT, 6800, 6800 XT, 6900 XT, 6950 XT
  const rx6000 = q.match(/\b(?:rx\s*)?(6[4-9][05]0)(?:\s*(xt))?\b/);
  if (rx6000 && !q.includes("hd") && (q.includes("rx") || q.includes("radeon") || q.includes("amd") || /^6[4-9][05]0/.test(q))) {
    const num = parseInt(rx6000[1], 10);
    const suffix = rx6000[2] ? " XT" : "";
    if (num <= 6400) {
      return {
        brand: "amd",
        silhouette: "mini-single",
        badge: `RX ${rx6000[1]}`,
        topStripText: "RADEON",
        width: 380,
        height: 176,
        fanCount: 1,
        fanStyle: "axial",
        connector: "pcie",
        bodyFill: "#22252c",
        secondaryFill: "#3d424d",
        frameColor: "#e62828",
        accentColor: "#e62828",
        fanRingColor: "#e62828",
        hubColor: "#e62828",
        pcbColor: "#1b1d22",
      };
    }
    const isTriple = num >= 6800;
    const isMidnight = num === 6950;
    return {
      brand: "amd",
      silhouette: "amd-rdna2",
      badge: `RX ${rx6000[1]}${suffix}`,
      topStripText: "RADEON",
      width: isTriple ? 550 : 500,
      height: isTriple ? 210 : 200,
      fanCount: isTriple ? 3 : 2,
      fanStyle: "axial",
      connector: "pcie",
      bodyFill: "#1e2026",
      secondaryFill: "#353942",
      frameColor: isMidnight ? "#353942" : "#cfd4dc",
      accentColor: "#e62828",
      fanRingColor: "#363a44",
      hubColor: "#e62828",
      pcbColor: "#191b20",
    };
  }

  // Radeon RX 5000 Series (RDNA 1 "Dented" Blower, 2019): RX 5500 XT, 5600 XT, 5700, 5700 XT
  const rx5000 = q.match(/\b(?:rx\s*)?(5[3567]00)(?:\s*(xt))?\b/);
  if (rx5000 && !q.includes("hd") && (q.includes("rx") || q.includes("radeon") || q.includes("amd") || /^5[567]00/.test(q))) {
    const num = parseInt(rx5000[1], 10);
    const suffix = rx5000[2] ? " XT" : "";
    const hasDent = num >= 5700 && Boolean(suffix);
    return {
      brand: "amd",
      silhouette: num >= 5700 ? "amd-rdna1-dent" : "compact-dual",
      badge: `RX ${rx5000[1]}${suffix}`,
      topStripText: "RADEON",
      width: num >= 5700 ? 530 : 480,
      height: 198,
      fanCount: num >= 5700 ? 1 : 2,
      fanStyle: num >= 5700 ? "blower" : "axial",
      connector: "pcie",
      bodyFill: "#3a3f49",
      secondaryFill: "#23262e",
      frameColor: "#585f6d",
      accentColor: "#e62828",
      fanRingColor: "#262930",
      hubColor: "#e62828",
      pcbColor: "#1b1d22",
      hasDent,
    };
  }

  // Radeon VII (2019 — Brushed Silver Triple-Fan + Red Corner Cube)
  if (/\bradeon\s*(vii|7)\b/.test(q)) {
    return {
      brand: "amd",
      silhouette: "amd-r9-vega",
      badge: "RADEON VII",
      topStripText: "RADEON",
      width: 548,
      height: 204,
      fanCount: 3,
      fanStyle: "axial",
      connector: "pcie",
      bodyFill: "#d5dae2",
      secondaryFill: "#b5bcc8",
      frameColor: "#e6ebf2",
      accentColor: "#e62828",
      fanRingColor: "#545966",
      hubColor: "#e62828",
      pcbColor: "#1c1e24",
      hasRedCube: true,
    };
  }

  // Radeon RX Vega 56 / Vega 64 / Frontier (2017)
  if (/\bvega\s*(56|64|fe|frontier)?\b/.test(q)) {
    const isSilver = q.includes("64") || q.includes("limited");
    const isBlue = q.includes("frontier") || q.includes("fe");
    const badge = q.includes("56")
      ? "VEGA 56"
      : q.includes("64")
        ? "VEGA 64"
        : isBlue
          ? "VEGA FE"
          : "RX VEGA";
    return {
      brand: "amd",
      silhouette: "amd-r9-vega",
      badge,
      topStripText: "RADEON",
      width: 530,
      height: 200,
      fanCount: 1,
      fanStyle: "blower",
      connector: "pcie",
      bodyFill: isBlue ? "#1d4f91" : isSilver ? "#cfd5de" : "#22242a",
      secondaryFill: isBlue ? "#163c6e" : isSilver ? "#aeb5c0" : "#353842",
      frameColor: isBlue ? "#d9a536" : isSilver ? "#e5e9f0" : "#3a3d46",
      accentColor: isBlue ? "#f0b429" : "#e62828",
      fanRingColor: "#252830",
      hubColor: "#e62828",
      pcbColor: "#181a1f",
      hasRedCube: true,
    };
  }

  // Radeon RX 400 / 500 Polaris (RX 460, 470, 480, 550, 560, 570, 580, 590 — 2016-2018)
  const rxPolaris = q.match(/\b(?:rx\s*)?([45][56789]0)\b/);
  if (rxPolaris && (q.includes("rx") || q.includes("radeon") || q.includes("amd") || q.includes("polaris"))) {
    const num = parseInt(rxPolaris[1], 10);
    const is480Ref = num === 480;
    return {
      brand: "amd",
      silhouette: is480Ref ? "classic-blower" : "compact-dual",
      badge: `RX ${rxPolaris[1]}`,
      topStripText: "RADEON",
      width: is480Ref ? 505 : 488,
      height: 196,
      fanCount: is480Ref ? 1 : 2,
      fanStyle: is480Ref ? "blower" : "axial",
      connector: "pcie",
      bodyFill: "#22252b",
      secondaryFill: "#3a3e48",
      frameColor: "#e62828",
      accentColor: "#e62828",
      fanRingColor: "#e62828",
      hubColor: "#e62828",
      pcbColor: "#1b1d22",
    };
  }

  // Radeon R7 / R9 200 & 300 & Fury (R9 280X, 290, 290X, 380, 390, 390X, Fury X, Nano — 2013-2015)
  const amdR9 = q.match(/\b(r[79]\s*(?:2[6789]0x?|3[789]0x?|fury\s*x?|nano)|fury\s*x)\b/);
  if (amdR9) {
    const isCompact = q.includes("fury") || q.includes("nano");
    return {
      brand: "amd",
      silhouette: isCompact ? "mini-single" : "amd-r9-vega",
      badge: amdR9[1].toUpperCase().replace(/\s+/g, " "),
      topStripText: "RADEON",
      width: isCompact ? 395 : 530,
      height: isCompact ? 190 : 198,
      fanCount: 1,
      fanStyle: isCompact ? "axial" : "blower",
      connector: "pcie",
      bodyFill: "#202228",
      secondaryFill: "#343742",
      frameColor: "#e62828",
      accentColor: "#e62828",
      fanRingColor: "#e62828",
      hubColor: "#e62828",
      pcbColor: "#181a1f",
      hasRedCube: false,
    };
  }

  // Radeon HD 2000 - HD 7000 Classic Black/Red Blower (HD 2900 XT, HD 4870, HD 5870, HD 6970, HD 7850, HD 7970 — 2007-2013)
  const amdHd = q.match(/\b(?:hd\s*)?([2-7][4-9][0579]0)(?:\s*(xt|x2))?\b/);
  if (amdHd && (q.includes("hd") || q.includes("radeon") || q.includes("amd") || q.includes("ati"))) {
    return {
      brand: "amd",
      silhouette: "classic-blower",
      badge: `HD ${amdHd[1]}`,
      topStripText: "RADEON",
      width: 520,
      height: 196,
      fanCount: 1,
      fanStyle: "blower",
      connector: "pcie",
      bodyFill: "#1f2127",
      secondaryFill: "#d92626",
      frameColor: "#e62828",
      accentColor: "#e62828",
      fanRingColor: "#e62828",
      hubColor: "#e62828",
      pcbColor: "#b82020",
      hasVents: true,
    };
  }

  // Earliest ATI Retro Exposed Crimson-Red PCB (ATI Rage, Radeon 7000-9800 Pro, X800, X1900 XTX — 1996-2006)
  if (/\b(ati|rage\s*128|9[5678]00\s*(?:pro|xt)?|x(?:800|850|1800|1900|1950))\b/.test(q)) {
    return {
      brand: "amd",
      silhouette: "retro-pcb",
      badge: formatBadge(rawModel, "9800 PRO"),
      topStripText: "ATI RADEON",
      width: 455,
      height: 176,
      fanCount: 1,
      fanStyle: "axial",
      connector: "agp",
      bodyFill: "#c92a2a",
      secondaryFill: "#d69e46",
      frameColor: "#e8b95b",
      accentColor: "#e62828",
      fanRingColor: "#d69e46",
      hubColor: "#e8b95b",
      pcbColor: "#c92a2a",
    };
  }

  return null;
}

/**
 * Main entry used by CartoonGPU: resolves an explicit `model` string (or falls
 * back gracefully to `kind` + `accentColor` for generic/non-GPU labels).
 */
export function resolveGpuSpec(
  model?: string,
  fallbackKind: "gpu-triple" | "gpu-dual" = "gpu-triple",
  fallbackAccent: string = COLORS.accentOrange
): GpuDesignSpec {
  const matched = matchGpuModel(model);
  if (matched) {
    return matched;
  }

  const isDual = fallbackKind === "gpu-dual";
  return {
    brand: "generic",
    silhouette: isDual ? "generic-dual" : "generic-triple",
    badge: "",
    width: isDual ? 540 : 520,
    height: isDual ? 220 : 196,
    fanCount: isDual ? 2 : 3,
    fanStyle: "axial",
    connector: "pcie",
    bodyFill: isDual ? COLORS.metalDark : COLORS.metalLight,
    secondaryFill: COLORS.metalMid,
    frameColor: COLORS.ink,
    accentColor: fallbackAccent,
    fanRingColor: isDual ? COLORS.ink : fallbackAccent,
    hubColor: isDual ? "#3a3d45" : "#eef0f4",
    pcbColor: "#1e2128",
  };
}
