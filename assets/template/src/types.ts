export type VideoFormat = "9:16" | "16:9";

export type CaptionPosition = "top" | "bottom";

export type TransitionKind =
  | "cut"
  | "slide-left"
  | "slide-up"
  | "diagonal-wipe"
  | "zoom";

export type SfxKind = "pop" | "ding" | "whoosh" | "slam";

export interface CaptionWord {
  text: string;
  /** Seconds from the start of the scene when this word becomes active */
  atSec: number;
  /** Highlight this word with a yellow marker box */
  highlight?: boolean;
}

export interface CaptionLine {
  startSec: number;
  endSec: number;
  words: CaptionWord[];
}

export interface SfxCue {
  /** Seconds from the start of the scene */
  atSec: number;
  sfx: SfxKind;
  volume?: number;
}

export interface BaseScene {
  id: string;
  durationSec: number;
  transitionIn?: TransitionKind;
  captions: CaptionLine[];
  sfx?: SfxCue[];
}

export interface ShelfItem {
  label: string;
  sublabel?: string;
  /** Optional explicit GPU series trigger (e.g. "RTX 4060", "RX 7900 XTX", "Arc B580"); defaults to auto-detecting from `label` */
  model?: string;
  kind: "gpu-dual" | "gpu-triple" | "chip";
  accentColor: string;
  chipFill?: string;
  showQuestionMark?: boolean;
}

export interface ShelfHookSceneData extends BaseScene {
  type: "shelf_hook";
  bannerText: string;
  bannerColor?: string;
  items: ShelfItem[];
}

export interface StampRevealSceneData extends BaseScene {
  type: "stamp_reveal";
  cardLabel?: string;
  /** Optional explicit GPU series trigger; defaults to auto-detecting from `cardLabel` */
  cardModel?: string;
  cardKind: "gpu-triple" | "gpu-dual" | "chip";
  accentColor: string;
  badgeTopColor?: string;
  badgeTopEmoji?: string;
  stampText: string;
  stampColor?: string;
  stampAtSec: number;
}

export interface CompareBarsSceneData extends BaseScene {
  type: "compare_bars";
  topCard: {
    name: string;
    /** Optional explicit GPU or CPU series trigger; defaults to auto-detecting from `name` */
    model?: string;
    price: string;
    priceColor?: string;
    metricLabel: string;
    metricValue: number;
    barColor: string;
    accentColor: string;
    kind: "gpu-triple" | "gpu-dual" | "chip";
  };
  bottomCard: {
    name: string;
    /** Optional explicit GPU or CPU series trigger; defaults to auto-detecting from `name` */
    model?: string;
    price: string;
    priceColor?: string;
    metricLabel: string;
    metricValue: number;
    barColor: string;
    accentColor: string;
    kind: "gpu-triple" | "gpu-dual" | "chip";
    eyes?: boolean;
  };
}

export interface PivotChipSceneData extends BaseScene {
  type: "pivot_chip";
  outgoingAccent: string;
  outgoingModel?: string;
  outgoingKind?: "gpu-triple" | "gpu-dual" | "chip";
  incomingLabel: string;
  incomingModel?: string;
  incomingColor: string;
  pivotAtSec: number;
}

export interface CurtainTeaserSceneData extends BaseScene {
  type: "curtain_teaser";
  titleBadge: string;
  titleBadgeColor?: string;
  claims: Array<{
    label: string;
    widthPct: number;
    color: string;
    atSec: number;
  }>;
  stampText?: string;
  stampAtSec?: number;
}

export interface GrowthPayoffSceneData extends BaseScene {
  type: "growth_payoff";
  heading: string;
  coinLabel: string;
  leftBarLabel: string;
  rightBarLabel: string;
  surgePercent: number;
  surgeAtSec: number;
  cardAccent: string;
  cardModel?: string;
  cardKind?: "gpu-triple" | "gpu-dual" | "chip";
}

export interface OutroCtaSceneData extends BaseScene {
  type: "outro_cta";
  headline: string;
  sublabel?: string;
  ctaBadge?: string;
  cardAccent: string;
  cardModel?: string;
  cardKind?: "gpu-triple" | "gpu-dual" | "chip";
  showHeartAtSec?: number;
}

export type SceneData =
  | ShelfHookSceneData
  | StampRevealSceneData
  | CompareBarsSceneData
  | PivotChipSceneData
  | CurtainTeaserSceneData
  | GrowthPayoffSceneData
  | OutroCtaSceneData;

export interface VideoScript {
  title: string;
  /** Target aspect ratio: "9:16" (1080x1920 Reels/Shorts) or "16:9" (1920x1080 Long Video) */
  format?: VideoFormat;
  /** Show floating CaptionPill overlay (default true; set false for clean 16:9 YouTube CC videos) */
  showCaptions?: boolean;
  /** Override caption placement (defaults to "top" in 9:16 and "bottom" in 16:9) */
  captionPosition?: CaptionPosition;
  /** Optional voice-over audio path inside public/, e.g. "audio/voiceover.mp3" */
  voiceoverFile?: string;
  voiceoverVolume?: number;
  /** Background music path inside public/ (defaults to "audio/bgm.wav"); set null to disable */
  bgmFile?: string | null;
  bgmVolume?: number;
  scenes: SceneData[];
}
