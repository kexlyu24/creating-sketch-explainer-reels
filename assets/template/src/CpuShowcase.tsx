import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { NotebookCanvas } from "./components/NotebookCanvas";
import { CartoonChip } from "./components/SketchCharacters";
import { COLORS, FONTS } from "./theme";

interface CpuShowcasePage {
  title: string;
  accent: string;
  textColor?: string;
  chips: Array<{ model: string; era: string; size?: number }>;
}

const CPU_PAGES: CpuShowcasePage[] = [
  {
    title: "INTEL CPU EVOLUTION (1971 – 2025)",
    accent: "#0071c5",
    chips: [
      { model: "Intel 4004", era: "1971 · Ceramic Gold DIP", size: 225 },
      { model: "Intel 8086", era: "1978 · 16-bit Ceramic DIP", size: 225 },
      { model: "Intel 486 DX", era: "1989 · Gold Ceramic PGA", size: 175 },
      { model: "Pentium II", era: "1997 · Slot 1 Cartridge", size: 220 },
      { model: "Pentium III", era: "1999 · Exposed Naked Die", size: 175 },
      { model: "Core 2 Duo", era: "2006 · Square Winged IHS", size: 175 },
      { model: "Core i7-2600K", era: "2011 · Sandy Bridge LGA", size: 175 },
      { model: "Core i9-14900K", era: "2023 · Tall LGA 1700", size: 155 },
      { model: "Core Ultra 9 285K", era: "2024 · Arrow Lake LGA 1851", size: 155 },
      { model: "Intel Xeon Platinum", era: "Server · HEDT Carrier Slab", size: 205 },
    ],
  },
  {
    title: "AMD CPU EVOLUTION (1998 – 2025)",
    accent: "#ef462b",
    chips: [
      { model: "AMD K6-2", era: "1998 · Silver Ceramic PGA", size: 175 },
      { model: "Athlon Slot A", era: "1999 · Slot A Cartridge", size: 220 },
      { model: "Athlon XP", era: "2001 · Naked Die + 4 Pads", size: 175 },
      { model: "Athlon 64", era: "2003 · First 64-bit IHS", size: 175 },
      { model: "AMD FX-8350", era: "2012 · Bulldozer AM3+", size: 175 },
      { model: "Ryzen 5 3600", era: "2019 · Classic AM4 PGA", size: 175 },
      { model: "Ryzen 7 5800X3D", era: "2022 · First 3D V-Cache", size: 175 },
      { model: "Ryzen 7 9800X3D", era: "2024 · AM5 Octopus IHS", size: 175 },
      { model: "Threadripper 7980X", era: "HEDT · Iconic Orange Rail", size: 205 },
      { model: "AMD EPYC 9965", era: "Server · Multi-Chiplet Slab", size: 205 },
    ],
  },
  {
    title: "APPLE SILICON & RETRO LEGENDS",
    accent: "#2d3138",
    chips: [
      { model: "MOS 6502", era: "1975 · Apple II / NES DIP", size: 225 },
      { model: "Zilog Z80", era: "1976 · Classic 8-bit DIP", size: 225 },
      { model: "Motorola 68000", era: "1979 · 64-pin Black DIP", size: 220 },
      { model: "PowerPC G4", era: "1999 · IBM / Motorola PGA", size: 175 },
      { model: "Cyrix 6x86", era: "1995 · Gold Ceramic PGA", size: 175 },
      { model: "Apple A18 Pro", era: "2024 · iPhone Mobile SoC", size: 180 },
      { model: "Apple M1", era: "2020 · Unified + 2 RAM", size: 185 },
      { model: "Apple M4", era: "2024 · Unified + 2 RAM", size: 185 },
      { model: "Apple M4 Max", era: "2024 · Unified + 4 RAM", size: 185 },
      { model: "Apple M4 Ultra", era: "UltraFusion Double-Wide", size: 210 },
    ],
  },
  {
    title: "MOBILE, ARM, SERVER & OPEN SILICON",
    accent: "#7651d6",
    chips: [
      { model: "Snapdragon 8 Gen 3", era: "Qualcomm · Flagship SoC", size: 180 },
      { model: "Snapdragon 8 Elite", era: "Qualcomm · Oryon Mobile", size: 180 },
      { model: "Snapdragon X Elite", era: "Qualcomm · ARM Laptop", size: 175 },
      { model: "MediaTek Helio G99", era: "MediaTek · Mainstream", size: 180 },
      { model: "Dimensity 9400", era: "MediaTek · Flagship SoC", size: 180 },
      { model: "Exynos 2500", era: "Samsung · Mobile SoC", size: 180 },
      { model: "Google Tensor G4", era: "Google · Pixel 4-Color", size: 180 },
      { model: "Huawei Kirin 9020", era: "HiSilicon · Crimson Gold", size: 180 },
      { model: "NVIDIA Grace", era: "Data Center · ARM Slab", size: 205 },
      { model: "RISC-V", era: "Open Source · Silicon ISA", size: 180 },
    ],
  },
];

export const CpuShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const page = CPU_PAGES[Math.min(CPU_PAGES.length - 1, Math.max(0, frame))];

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
            color: page.textColor ?? COLORS.white,
            letterSpacing: "0.04em",
            marginBottom: 30,
            filter: "url(#sketch-wobble)",
          }}
        >
          {page.title}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "24px 26px",
            width: "100%",
            alignItems: "end",
          }}
        >
          {page.chips.map((item) => (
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
                padding: "18px 12px 14px",
                minHeight: 306,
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
                <CartoonChip model={item.model} size={item.size ?? 180} />
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontFamily: FONTS.sketch,
                  fontSize: 32,
                  color: COLORS.ink,
                  lineHeight: 1.1,
                  textAlign: "center",
                }}
              >
                {item.model}
              </div>
              <div
                style={{
                  fontFamily: FONTS.caption,
                  fontSize: 19,
                  fontWeight: 700,
                  color: COLORS.inkMuted,
                  marginTop: 4,
                  textAlign: "center",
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
