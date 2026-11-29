import { COLORS } from "../theme";
import { VideoScript } from "../types";

/**
 * Editable data-driven script following the exact TEK101 narrative arc:
 * 1. Shelf Hook (familiar brands -> unknown challenger)
 * 2. Stamp Reveal (instant stakes)
 * 3. Compare Bars (David vs Goliath price & specs)
 * 4. Pivot Chip (dramatic shift to the real story)
 * 5. Curtain Teaser (bold next-gen claims + skeptical stamp)
 * 6. Growth Payoff (dramatic surging chart)
 * 7. Outro CTA (branded host waving)
 *
 * Edit teks, warna, durasi, dan SFX di file ini untuk bikin video baru!
 */
export const exampleScript: VideoScript = {
  title: "Sketch Explainer Template Demo",
  // "9:16" = Reels/Shorts (1080x1920), "16:9" = Long Video YouTube (1920x1080)
  format: "9:16",
  // Set false untuk mematikan caption pill bawaan (misal untuk 16:9 pakai CC YouTube):
  showCaptions: true,
  // Uncomment setelah file narasi ada di public/audio/voiceover.mp3:
  // voiceoverFile: "audio/voiceover.mp3",
  voiceoverVolume: 1,
  // Backsound otomatis aktif memakai public/audio/bgm.wav (ganti file/volume sesuai selera):
  bgmFile: "audio/bgm.wav",
  bgmVolume: 0.14,
  scenes: [
    {
      id: "scene_01_hook",
      type: "shelf_hook",
      durationSec: 5.5,
      transitionIn: "cut",
      bannerText: "YOUR TOPIC HEADLINE",
      bannerColor: COLORS.bannerGreen,
      items: [
        { label: "NVIDIA", kind: "gpu-dual", accentColor: COLORS.nvidiaGreen },
        { label: "AMD", kind: "gpu-triple", accentColor: COLORS.alertRed },
        {
          label: "APPLE",
          sublabel: "APPLE",
          kind: "chip",
          accentColor: COLORS.metalLight,
          chipFill: "#d6d4cf",
        },
        {
          label: "CHALLENGER?",
          kind: "gpu-triple",
          accentColor: COLORS.accentOrange,
          showQuestionMark: true,
        },
      ],
      captions: [
        {
          startSec: 0,
          endSec: 2.6,
          words: [
            { text: "We", atSec: 0.0 },
            { text: "all", atSec: 0.2 },
            { text: "know", atSec: 0.4 },
            { text: "Nvidia,", atSec: 0.7, highlight: true },
            { text: "AMD,", atSec: 1.4 },
            { text: "and", atSec: 1.9 },
            { text: "Apple.", atSec: 2.1 },
          ],
        },
        {
          startSec: 2.6,
          endSec: 5.5,
          words: [
            { text: "But", atSec: 2.6 },
            { text: "have", atSec: 2.85 },
            { text: "you", atSec: 3.05 },
            { text: "heard", atSec: 3.3 },
            { text: "of", atSec: 3.6 },
            { text: "this", atSec: 3.85 },
            { text: "rival?", atSec: 4.15, highlight: true },
          ],
        },
      ],
      sfx: [
        { atSec: 0.05, sfx: "pop" },
        { atSec: 1.35, sfx: "whoosh" },
        { atSec: 2.7, sfx: "whoosh" },
        { atSec: 4.1, sfx: "ding" },
      ],
    },
    {
      id: "scene_02_stamp",
      type: "stamp_reveal",
      durationSec: 3.5,
      transitionIn: "diagonal-wipe",
      cardKind: "gpu-triple",
      accentColor: COLORS.accentOrange,
      badgeTopColor: COLORS.alertRed,
      badgeTopEmoji: "⚡",
      stampText: "BLACKLISTED",
      stampColor: COLORS.alertRed,
      stampAtSec: 1.5,
      captions: [
        {
          startSec: 0,
          endSec: 1.4,
          words: [
            { text: "It's", atSec: 0.0 },
            { text: "a", atSec: 0.2 },
            { text: "bold", atSec: 0.4 },
            { text: "challenger,", atSec: 0.7 },
          ],
        },
        {
          startSec: 1.4,
          endSec: 3.5,
          words: [
            { text: "and", atSec: 1.4 },
            { text: "regulators", atSec: 1.55 },
            { text: "blacklisted", atSec: 1.85, highlight: true },
            { text: "it.", atSec: 2.4 },
          ],
        },
      ],
      sfx: [
        { atSec: 0.05, sfx: "whoosh" },
        { atSec: 1.5, sfx: "slam", volume: 0.9 },
      ],
    },
    {
      id: "scene_03_compare",
      type: "compare_bars",
      durationSec: 4.8,
      transitionIn: "slide-left",
      topCard: {
        name: "MTT S80",
        price: "$164",
        priceColor: COLORS.highlightYellow,
        metricLabel: "CHALLENGER: 4,096 CORES",
        metricValue: 4096,
        barColor: COLORS.accentOrange,
        accentColor: COLORS.accentOrange,
        kind: "gpu-triple",
      },
      bottomCard: {
        name: "RTX 5090",
        price: "$1,999",
        priceColor: COLORS.white,
        metricLabel: "LEADER: 21,760 CORES",
        metricValue: 21760,
        barColor: COLORS.chartGreen,
        accentColor: COLORS.nvidiaGreen,
        kind: "gpu-dual",
        eyes: true,
      },
      captions: [
        {
          startSec: 0,
          endSec: 2.1,
          words: [
            { text: "At", atSec: 0.0 },
            { text: "$164,", atSec: 0.25, highlight: true },
            { text: "how", atSec: 0.8 },
            { text: "does", atSec: 1.0 },
            { text: "it", atSec: 1.2 },
            { text: "face", atSec: 1.4 },
            { text: "the", atSec: 1.6 },
            { text: "$1,999", atSec: 1.75, highlight: true },
            { text: "king?", atSec: 1.95 },
          ],
        },
        {
          startSec: 2.1,
          endSec: 4.8,
          words: [
            { text: "The", atSec: 2.1 },
            { text: "leader", atSec: 2.3 },
            { text: "packs", atSec: 2.6 },
            { text: "five", atSec: 2.9, highlight: true },
            { text: "times", atSec: 3.2 },
            { text: "the", atSec: 3.5 },
            { text: "cores.", atSec: 3.7 },
          ],
        },
      ],
      sfx: [
        { atSec: 0.05, sfx: "pop" },
        { atSec: 0.55, sfx: "slam" },
        { atSec: 1.75, sfx: "pop" },
        { atSec: 2.05, sfx: "ding" },
      ],
    },
    {
      id: "scene_04_pivot",
      type: "pivot_chip",
      durationSec: 3.2,
      transitionIn: "diagonal-wipe",
      outgoingAccent: COLORS.accentOrange,
      incomingLabel: "AI",
      incomingColor: COLORS.aiPurple,
      pivotAtSec: 1.35,
      captions: [
        {
          startSec: 0,
          endSec: 1.35,
          words: [
            { text: "But", atSec: 0.0 },
            { text: "here's", atSec: 0.25 },
            { text: "the", atSec: 0.5 },
            { text: "twist:", atSec: 0.75, highlight: true },
          ],
        },
        {
          startSec: 1.35,
          endSec: 3.2,
          words: [
            { text: "its", atSec: 1.35 },
            { text: "biggest", atSec: 1.6 },
            { text: "bet", atSec: 1.9 },
            { text: "is", atSec: 2.1 },
            { text: "AI.", atSec: 2.3, highlight: true },
          ],
        },
      ],
      sfx: [
        { atSec: 0.1, sfx: "whoosh" },
        { atSec: 1.4, sfx: "slam" },
        { atSec: 1.7, sfx: "ding" },
      ],
    },
    {
      id: "scene_05_curtain",
      type: "curtain_teaser",
      durationSec: 4.4,
      transitionIn: "slide-left",
      titleBadge: "NEXT FLAGSHIP",
      titleBadgeColor: COLORS.highlightYellow,
      claims: [
        { label: "SPEED: 15X FASTER", widthPct: 34, color: COLORS.aiPurple, atSec: 0.9 },
        { label: "RAY TRACING: 50X FASTER", widthPct: 92, color: COLORS.aiPurple, atSec: 2.0 },
      ],
      stampText: "CLAIMED",
      stampAtSec: 3.1,
      captions: [
        {
          startSec: 0,
          endSec: 2.0,
          words: [
            { text: "Next", atSec: 0.0 },
            { text: "up:", atSec: 0.3 },
            { text: "15x", atSec: 0.85, highlight: true },
            { text: "the", atSec: 1.2 },
            { text: "speed,", atSec: 1.4 },
          ],
        },
        {
          startSec: 2.0,
          endSec: 4.4,
          words: [
            { text: "and", atSec: 2.0 },
            { text: "50x", atSec: 2.25, highlight: true },
            { text: "ray", atSec: 2.6 },
            { text: "tracing", atSec: 2.85 },
            { text: "(claimed).", atSec: 3.15, highlight: true },
          ],
        },
      ],
      sfx: [
        { atSec: 0.05, sfx: "whoosh" },
        { atSec: 0.9, sfx: "pop" },
        { atSec: 2.0, sfx: "pop" },
        { atSec: 3.1, sfx: "slam" },
      ],
    },
    {
      id: "scene_06_payoff",
      type: "growth_payoff",
      durationSec: 4.5,
      transitionIn: "slide-up",
      heading: "AI",
      coinLabel: "$1.1 BILLION",
      leftBarLabel: "IPO",
      rightBarLabel: "DAY 1",
      surgePercent: 400,
      surgeAtSec: 1.8,
      cardAccent: COLORS.accentOrange,
      captions: [
        {
          startSec: 0,
          endSec: 1.8,
          words: [
            { text: "Investors", atSec: 0.0 },
            { text: "bet", atSec: 0.45 },
            { text: "$1.1", atSec: 0.75, highlight: true },
            { text: "billion,", atSec: 1.1 },
          ],
        },
        {
          startSec: 1.8,
          endSec: 4.5,
          words: [
            { text: "and", atSec: 1.8 },
            { text: "the", atSec: 2.0 },
            { text: "stock", atSec: 2.2 },
            { text: "jumped", atSec: 2.45 },
            { text: "400%", atSec: 2.75, highlight: true },
            { text: "on", atSec: 3.3 },
            { text: "day", atSec: 3.55 },
            { text: "one.", atSec: 3.8 },
          ],
        },
      ],
      sfx: [
        { atSec: 0.55, sfx: "pop" },
        { atSec: 1.8, sfx: "whoosh" },
        { atSec: 2.35, sfx: "ding" },
      ],
    },
    {
      id: "scene_07_outro",
      type: "outro_cta",
      durationSec: 3.2,
      transitionIn: "diagonal-wipe",
      headline: "WANT MORE TECH NEWS?",
      ctaBadge: "FOLLOW · LIKE · COMMENT",
      cardAccent: COLORS.accentOrange,
      showHeartAtSec: 1.3,
      captions: [
        {
          startSec: 0,
          endSec: 1.4,
          words: [
            { text: "Want", atSec: 0.0 },
            { text: "the", atSec: 0.25 },
            { text: "latest", atSec: 0.5 },
            { text: "tech", atSec: 0.85 },
            { text: "news?", atSec: 1.05 },
          ],
        },
        {
          startSec: 1.4,
          endSec: 3.2,
          words: [
            { text: "Follow,", atSec: 1.4, highlight: true },
            { text: "like,", atSec: 1.9 },
            { text: "comment", atSec: 2.3 },
            { text: "below.", atSec: 2.7 },
          ],
        },
      ],
      sfx: [
        { atSec: 0.05, sfx: "pop" },
        { atSec: 1.3, sfx: "ding" },
      ],
    },
  ],
};
