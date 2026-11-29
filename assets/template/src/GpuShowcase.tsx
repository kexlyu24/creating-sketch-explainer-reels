import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { NotebookCanvas } from "./components/NotebookCanvas";
import { CartoonGPU } from "./components/SketchCharacters";
import { COLORS, FONTS } from "./theme";

interface ShowcasePage {
  title: string;
  accent: string;
  cards: Array<{ model: string; era: string }>;
}

const PAGES: ShowcasePage[] = [
  {
    title: "NVIDIA GPU EVOLUTION (1999 – 2025)",
    accent: "#76b900",
    cards: [
      { model: "GeForce 256", era: "1999 · Bare Green PCB" },
      { model: "GeForce 8800 GTX", era: "2006 · Classic Blower" },
      { model: "GT 710", era: "Budget · Passive Mini" },
      { model: "GTX 1080 Ti", era: "2017 · Silver NVTTM" },
      { model: "GTX 1660 Super", era: "2019 · Compact Dual" },
      { model: "RTX 2080 Ti", era: "2018 · Turing FE" },
      { model: "RTX 3080", era: "2020 · Ampere X-Flow" },
      { model: "RTX 4060", era: "2023 · Compact Dual" },
      { model: "RTX 4090", era: "2022 · Chonky Ada FE" },
      { model: "RTX 5090", era: "2025 · Blackwell Dual-Flow" },
    ],
  },
  {
    title: "AMD / ATI GPU EVOLUTION (2003 – 2025)",
    accent: "#e62828",
    cards: [
      { model: "ATI 9800 Pro", era: "2003 · Bare Red PCB" },
      { model: "Radeon HD 7970", era: "2012 · Red-Stripe Blower" },
      { model: "R9 290X", era: "2013 · Red Slash Blower" },
      { model: "RX 580", era: "2017 · Polaris Dual" },
      { model: "Vega 64", era: "2017 · Silver + Red Cube" },
      { model: "Radeon VII", era: "2019 · Silver Triple" },
      { model: "RX 5700 XT", era: "2019 · RDNA 1 Dented" },
      { model: "RX 6800 XT", era: "2020 · RDNA 2 Silver" },
      { model: "RX 7900 XTX", era: "2022 · RDNA 3 Stealth" },
      { model: "RX 9070 XT", era: "2025 · RDNA 4 Cyber" },
    ],
  },
  {
    title: "INTEL GPU EVOLUTION & SPECIAL EDITIONS",
    accent: "#0071c5",
    cards: [
      { model: "Intel i740", era: "1998 · Bare Blue AGP" },
      { model: "Iris Xe DG1", era: "2020 · White + Blue Slash" },
      { model: "Arc A380", era: "2022 · Mini Single Fan" },
      { model: "Arc A750", era: "2022 · Alchemist Chrome" },
      { model: "Arc A770", era: "2022 · Alchemist RGB Rim" },
      { model: "Arc B580", era: "2024 · Battlemage LE" },
      { model: "Arc C770", era: "2026+ · Celestial Triple" },
      { model: "RTX 4070 Super", era: "2024 · Stealth Black FE" },
    ],
  },
];

export const GpuShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const page = PAGES[Math.min(PAGES.length - 1, Math.max(0, frame))];

  return (
    <AbsoluteFill>
      <NotebookCanvas />
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "56px 44px 48px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            backgroundColor: page.accent,
            border: `7px solid ${COLORS.ink}`,
            borderRadius: 16,
            padding: "12px 34px",
            fontFamily: FONTS.sketch,
            fontSize: 44,
            color: page.accent === "#76b900" ? COLORS.ink : COLORS.white,
            letterSpacing: "0.04em",
            marginBottom: 34,
            filter: "url(#sketch-wobble)",
          }}
        >
          {page.title}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "28px 26px",
            width: "100%",
            alignItems: "end",
          }}
        >
          {page.cards.map((item) => (
            <div
              key={item.model}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
                backgroundColor: COLORS.white,
                border: `5px solid ${COLORS.ink}`,
                borderRadius: 18,
                padding: "24px 12px 16px",
                minHeight: 300,
              }}
            >
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CartoonGPU model={item.model} scale={0.74} />
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontFamily: FONTS.sketch,
                  fontSize: 34,
                  color: COLORS.ink,
                  lineHeight: 1.1,
                }}
              >
                {item.model}
              </div>
              <div
                style={{
                  fontFamily: FONTS.caption,
                  fontSize: 20,
                  fontWeight: 700,
                  color: COLORS.inkMuted,
                  marginTop: 4,
                }}
              >
                {item.era}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
