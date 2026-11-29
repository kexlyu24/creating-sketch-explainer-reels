import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPatrickHand } from "@remotion/google-fonts/PatrickHand";

const inter = loadInter("normal", {
  weights: ["600", "700", "800"],
  subsets: ["latin"],
});

const patrickHand = loadPatrickHand("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

export const VIDEO_FORMATS = {
  "9:16": {
    width: 1080,
    height: 1920,
    fps: 30,
  },
  "16:9": {
    width: 1920,
    height: 1080,
    fps: 30,
  },
} as const;

export const VIDEO_CONFIG = VIDEO_FORMATS["9:16"];

export const isLandscapeCanvas = (width: number, height: number): boolean =>
  width > height;

export const COLORS = {
  paper: "#eee8dd",
  gridLine: "rgba(150, 138, 118, 0.28)",
  ink: "#16161a",
  inkMuted: "#6f6b64",
  pillBg: "rgba(250, 247, 241, 0.96)",
  pillShadow: "rgba(22, 22, 26, 0.09)",
  captionDim: "#a9a49c",
  highlightYellow: "#fbc50f",
  shelfBrown: "#8c5828",
  bannerGreen: "#9bd628",
  nvidiaGreen: "#6da003",
  chartGreen: "#24993f",
  alertRed: "#ef462b",
  accentOrange: "#f7a015",
  aiPurple: "#7651d6",
  aiPurpleLight: "#a88ce4",
  brandBlue: "#406bfb",
  armBlue: "#125dd4",
  metalLight: "#d5d7dc",
  metalMid: "#5b5d63",
  metalDark: "#2d3138",
  gold: "#d8a454",
  white: "#faf7f1",
} as const;

export const FONTS = {
  caption: `${inter.fontFamily}, "Segoe UI", system-ui, sans-serif`,
  sketch: `${patrickHand.fontFamily}, "Comic Sans MS", cursive, sans-serif`,
} as const;

export const LAYOUT = {
  gridSize: 80,
  captionTop: 300,
  landscapeCaptionBottom: 44,
  shelfY: 1180,
  landscapeShelfY: 835,
  strokeWidth: 7,
} as const;
