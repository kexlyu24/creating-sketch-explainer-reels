import React from "react";
import { COLORS, FONTS } from "../theme";
import { CpuDesignSpec } from "./cpuCatalog";

const Pin1Triangle: React.FC<{ x: number; y: number; size?: number; color?: string }> = ({
  x,
  y,
  size = 18,
  color = "#e5b84b",
}) => (
  <polygon
    points={`${x},${y} ${x + size},${y} ${x},${y - size}`}
    fill={color}
    stroke={COLORS.ink}
    strokeWidth="2.5"
    strokeLinejoin="round"
  />
);

const SubPill: React.FC<{
  text: string;
  cx: number;
  cy: number;
  bg: string;
  textColor?: string;
}> = ({ text, cx, cy, bg, textColor = COLORS.white }) => {
  const w = Math.max(76, text.length * 11 + 22);
  const h = 24;
  return (
    <g transform={`translate(${cx - w / 2}, ${cy - h / 2})`}>
      <rect
        x="0"
        y="0"
        width={w}
        height={h}
        rx="6"
        fill={bg}
        stroke={COLORS.ink}
        strokeWidth="3"
      />
      <text
        x={w / 2}
        y="17.5"
        textAnchor="middle"
        fill={textColor}
        fontFamily={FONTS.sketch}
        fontSize="16"
        letterSpacing="0.04em"
      >
        {text}
      </text>
    </g>
  );
};

const fitFontSize = (text: string, base: number, maxChars: number): number => {
  if (text.length <= maxChars) return base;
  return Math.max(18, Math.round((base * maxChars) / text.length));
};

/**
 * Renders the era- & brand-accurate hand-drawn SVG body for any CpuDesignSpec.
 * Coordinates live in `0..spec.width` x `0..spec.height`.
 */
export const renderCpuBody = (
  spec: CpuDesignSpec,
  smiling: boolean
): React.ReactNode => {
  const { width: W, height: H, silhouette } = spec;
  const cx = W / 2;
  const cy = H / 2;
  const textShiftY = smiling ? -20 : 0;

  switch (silhouette) {
    /* 1. 1971-1982 CLASSIC DIP CERAMIC / PLASTIC (Intel 4004, 8086, MOS 6502, Z80, Motorola 68000) */
    case "dip-ceramic": {
      const bodyX = 16;
      const bodyY = 30;
      const bodyW = W - 32;
      const bodyH = H - 60;
      const pinCount = W >= 380 ? 12 : W >= 360 ? 10 : 8;
      const pinStep = (bodyW - 44) / (pinCount - 1);
      return (
        <g>
          {/* Metallic DIP Legs along top & bottom */}
          {Array.from({ length: pinCount }, (_, i) => {
            const px = bodyX + 22 + i * pinStep;
            return (
              <React.Fragment key={i}>
                <rect
                  x={px - 5}
                  y="4"
                  width="10"
                  height="28"
                  rx="2"
                  fill={spec.pinColor}
                  stroke={COLORS.ink}
                  strokeWidth="3.5"
                />
                <rect
                  x={px - 5}
                  y={H - 32}
                  width="10"
                  height="28"
                  rx="2"
                  fill={spec.pinColor}
                  stroke={COLORS.ink}
                  strokeWidth="3.5"
                />
              </React.Fragment>
            );
          })}
          {/* Main Horizontal DIP Body */}
          <rect
            x={bodyX}
            y={bodyY}
            width={bodyW}
            height={bodyH}
            rx="10"
            fill={spec.pcbColor}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Iconic Pin-1 Semicircular Notch on Left Edge */}
          <path
            d={`M ${bodyX} ${cy - 18} A 18 18 0 0 1 ${bodyX} ${cy + 18}`}
            fill={COLORS.paper}
            stroke={COLORS.ink}
            strokeWidth="5.5"
          />
          {/* Pin-1 Orientation Dot */}
          <circle
            cx={bodyX + 34}
            cy={bodyY + bodyH - 22}
            r="6"
            fill={spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="2.5"
          />
          {/* Vintage Gold Ceramic Lid (Intel 4004 / 8086) */}
          {spec.hasGoldLid && (
            <rect
              x={cx - 86}
              y={bodyY + 14}
              width="172"
              height={bodyH - 28}
              rx="6"
              fill={spec.ihsColor}
              stroke={COLORS.ink}
              strokeWidth="4.5"
            />
          )}
          {/* Typography */}
          <text
            x={cx}
            y={cy - 10 + textShiftY}
            textAnchor="middle"
            fill={spec.hasGoldLid ? "#16161a" : spec.accentColor}
            fontFamily={FONTS.sketch}
            fontSize="24"
            letterSpacing="0.06em"
          >
            {spec.topText}
          </text>
          <text
            x={cx}
            y={cy + 26 + textShiftY}
            textAnchor="middle"
            fill={spec.hasGoldLid ? "#16161a" : spec.textColor}
            fontFamily={FONTS.sketch}
            fontSize={fitFontSize(spec.modelText, 40, 7)}
            fontWeight="bold"
          >
            {spec.modelText}
          </text>
        </g>
      );
    }

    /* 2. 1982-1998 RETRO CERAMIC PGA w/ GOLD OR SILVER CAP (386, 486, Pentium, K6-2, Cyrix, PowerPC) */
    case "ceramic-pga": {
      const pad = 26;
      const bw = W - pad * 2;
      const bh = H - pad * 2;
      const pins = [54, 88, 122, 156, 190, 224];
      const capW = Math.round(bw * 0.56);
      const capH = Math.round(bh * 0.56);
      return (
        <g>
          {/* Dense Metallic PGA Pin Teeth on all 4 sides */}
          {pins.map((p) => {
            const px = (p / 286) * W;
            const py = (p / 286) * H;
            return (
              <React.Fragment key={p}>
                <line x1={px} y1="6" x2={px} y2={pad + 2} stroke={spec.pinColor} strokeWidth="7" strokeLinecap="round" />
                <line x1={px} y1={H - pad - 2} x2={px} y2={H - 6} stroke={spec.pinColor} strokeWidth="7" strokeLinecap="round" />
                <line x1="6" y1={py} x2={pad + 2} y2={py} stroke={spec.pinColor} strokeWidth="7" strokeLinecap="round" />
                <line x1={W - pad - 2} y1={py} x2={W - 6} y2={py} stroke={spec.pinColor} strokeWidth="7" strokeLinecap="round" />
              </React.Fragment>
            );
          })}
          {/* Ceramic Square Substrate */}
          <rect
            x={pad}
            y={pad}
            width={bw}
            height={bh}
            rx="12"
            fill={spec.pcbColor}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Ceramic Inner Step */}
          <rect
            x={pad + 14}
            y={pad + 14}
            width={bw - 28}
            height={bh - 28}
            rx="8"
            fill="none"
            stroke="#736c80"
            strokeWidth="3.5"
          />
          <Pin1Triangle x={pad + 12} y={pad + bh - 12} size={18} />
          {/* Iconic Center Gold or Silver Metal Lid */}
          <rect
            x={cx - capW / 2}
            y={cy - capH / 2}
            width={capW}
            height={capH}
            rx="10"
            fill={spec.ihsColor}
            stroke={COLORS.ink}
            strokeWidth="5.5"
          />
          {/* Subtle Metallic Diagonal Shine */}
          <line
            x1={cx - capW / 2 + 14}
            y1={cy - capH / 2 + 10}
            x2={cx - capW / 2 + 44}
            y2={cy - capH / 2 + 10}
            stroke={COLORS.white}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <text
            x={cx}
            y={cy - 14 + textShiftY}
            textAnchor="middle"
            fill={spec.textColor}
            fontFamily={FONTS.sketch}
            fontSize="24"
          >
            {spec.topText}
          </text>
          <text
            x={cx}
            y={cy + 24 + textShiftY}
            textAnchor="middle"
            fill={spec.textColor}
            fontFamily={FONTS.sketch}
            fontSize={fitFontSize(spec.modelText, 34, 7)}
            fontWeight="bold"
          >
            {spec.modelText}
          </text>
        </g>
      );
    }

    /* 3. 1997-2000 ICONIC BLACK RIBBED SLOT 1 / SLOT A CARTRIDGE (Pentium II, Athlon Slot A) */
    case "slot-cartridge": {
      const bx = 14;
      const by = 14;
      const bw = W - 28;
      const bh = H - 46;
      return (
        <g>
          {/* Wide Gold Slot Edge Connector along bottom */}
          <rect
            x={bx + 36}
            y={by + bh - 4}
            width="110"
            height="24"
            rx="3"
            fill={spec.pinColor}
            stroke={COLORS.ink}
            strokeWidth="5"
          />
          <rect
            x={bx + 158}
            y={by + bh - 4}
            width={bw - 194}
            height="24"
            rx="3"
            fill={spec.pinColor}
            stroke={COLORS.ink}
            strokeWidth="5"
          />
          {/* Main Black Ribbed SECC Plastic Cartridge */}
          <rect
            x={bx}
            y={by}
            width={bw}
            height={bh}
            rx="14"
            fill={spec.pcbColor}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Side Vertical Cooling Grip Ribs */}
          {[0, 1, 2, 3].map((i) => (
            <React.Fragment key={i}>
              <line
                x1={bx + 20 + i * 12}
                y1={by + 16}
                x2={bx + 20 + i * 12}
                y2={by + bh - 16}
                stroke="#3b404d"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <line
                x1={bx + bw - 20 - i * 12}
                y1={by + 16}
                x2={bx + bw - 20 - i * 12}
                y2={by + bh - 16}
                stroke="#3b404d"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </React.Fragment>
          ))}
          {/* Brand Colored Hologram Stripe */}
          <rect
            x={bx + 76}
            y={by + 16}
            width={bw - 152}
            height="14"
            rx="4"
            fill={spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="3.5"
          />
          {/* Center Nameplate */}
          <rect
            x={bx + 76}
            y={by + 36}
            width={bw - 152}
            height={bh - 52}
            rx="8"
            fill={spec.ihsColor}
            stroke={COLORS.ink}
            strokeWidth="4.5"
          />
          <text
            x={cx}
            y={by + 68 + textShiftY}
            textAnchor="middle"
            fill="#b8c0ce"
            fontFamily={FONTS.sketch}
            fontSize="22"
          >
            {spec.topText}
          </text>
          <text
            x={cx}
            y={by + 104 + textShiftY}
            textAnchor="middle"
            fill={spec.textColor}
            fontFamily={FONTS.sketch}
            fontSize={fitFontSize(spec.modelText, 36, 9)}
            fontWeight="bold"
          >
            {spec.modelText}
          </text>
          {spec.subTag && !smiling && (
            <SubPill text={spec.subTag} cx={cx} cy={by + bh - 18} bg={spec.accentColor} />
          )}
        </g>
      );
    }

    /* 4. 1999-2003 SOCKET 370 / SOCKET A EXPOSED NAKED SILICON DIE (Athlon XP, Pentium III) */
    case "exposed-die": {
      const pad = 20;
      const bw = W - pad * 2;
      const bh = H - pad * 2;
      const foamCorners = [
        [pad + 26, pad + 26],
        [pad + bw - 26, pad + 26],
        [pad + 26, pad + bh - 26],
        [pad + bw - 26, pad + bh - 26],
      ];
      return (
        <g>
          {/* Gold PGA Pin Edge Fringe */}
          {Array.from({ length: 7 }, (_, i) => {
            const p = pad + 26 + i * ((bw - 52) / 6);
            return (
              <React.Fragment key={i}>
                <line x1={p} y1="6" x2={p} y2={pad} stroke={spec.pinColor} strokeWidth="6" strokeLinecap="round" />
                <line x1={p} y1={H - pad} x2={p} y2={H - 6} stroke={spec.pinColor} strokeWidth="6" strokeLinecap="round" />
                <line x1="6" y1={p} x2={pad} y2={p} stroke={spec.pinColor} strokeWidth="6" strokeLinecap="round" />
                <line x1={W - pad} y1={p} x2={W - 6} y2={p} stroke={spec.pinColor} strokeWidth="6" strokeLinecap="round" />
              </React.Fragment>
            );
          })}
          {/* Green / Maroon Ceramic Substrate */}
          <rect
            x={pad}
            y={pad}
            width={bw}
            height={bh}
            rx="14"
            fill={spec.pcbColor}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Iconic 4 Round Black Foam Corner Bumper Pads */}
          {foamCorners.map(([fx, fy], i) => (
            <circle
              key={i}
              cx={fx}
              cy={fy}
              r="16"
              fill="#1c1f26"
              stroke={COLORS.ink}
              strokeWidth="4.5"
            />
          ))}
          {/* Tiny Gold SMD Resistor Bridges */}
          {[cx - 48, cx - 24, cx, cx + 24, cx + 48].map((rx, i) => (
            <rect
              key={i}
              x={rx - 6}
              y={pad + 24}
              width="12"
              height="16"
              rx="2"
              fill="#e0b34c"
              stroke={COLORS.ink}
              strokeWidth="2.5"
            />
          ))}
          {/* Exposed Mirror-Purple/Blue Naked Silicon Core Die */}
          <rect
            x={cx - 46}
            y={cy - 44}
            width="92"
            height="68"
            rx="6"
            fill={spec.ihsColor}
            stroke={COLORS.ink}
            strokeWidth="5.5"
          />
          {/* Iridescent Shine Streaks on Naked Silicon */}
          <line x1={cx - 32} y1={cy - 36} x2={cx - 12} y2={cy + 14} stroke="#c8bfff" strokeWidth="5" strokeLinecap="round" />
          <line x1={cx - 12} y1={cy - 36} x2={cx + 8} y2={cy + 14} stroke="#e9e4ff" strokeWidth="3.5" strokeLinecap="round" />
          {/* Black Model Sticker Strip Below Die */}
          {!smiling && (
            <g>
              <rect
                x={cx - 82}
                y={cy + 36}
                width="164"
                height="42"
                rx="6"
                fill="#16181e"
                stroke={spec.accentColor}
                strokeWidth="3.5"
              />
              <text
                x={cx}
                y={cy + 65}
                textAnchor="middle"
                fill={spec.textColor}
                fontFamily={FONTS.sketch}
                fontSize={fitFontSize(spec.modelText, 27, 10)}
                fontWeight="bold"
              >
                {spec.modelText}
              </text>
            </g>
          )}
        </g>
      );
    }

    /* 5. 2001-2021 CLASSIC INTEL SQUARE WINGED IHS (Pentium 4, Core 2 Duo, Core i7-2600K, i9-9900K) */
    case "intel-square-ihs": {
      const pad = 16;
      const bw = W - pad * 2;
      const bh = H - pad * 2;
      return (
        <g>
          {/* Classic Teal-Green Square Intel PCB */}
          <rect
            x={pad}
            y={pad}
            width={bw}
            height={bh}
            rx="12"
            fill={spec.pcbColor}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Side Socket Retention Notches */}
          <circle cx={pad} cy={pad + 54} r="8" fill={COLORS.paper} stroke={COLORS.ink} strokeWidth="4" />
          <circle cx={pad + bw} cy={pad + 54} r="8" fill={COLORS.paper} stroke={COLORS.ink} strokeWidth="4" />
          <Pin1Triangle x={pad + 10} y={pad + bh - 10} size={18} />
          {/* Iconic Stepped "Winged" Nickel-Plated Silver IHS */}
          <path
            d={`M ${pad + 36} ${pad + 20}
                L ${pad + bw - 36} ${pad + 20}
                L ${pad + bw - 26} ${pad + 48}
                L ${pad + bw - 14} ${pad + 56}
                L ${pad + bw - 14} ${pad + bh - 56}
                L ${pad + bw - 26} ${pad + bh - 48}
                L ${pad + bw - 36} ${pad + bh - 20}
                L ${pad + 36} ${pad + bh - 20}
                L ${pad + 26} ${pad + bh - 48}
                L ${pad + 14} ${pad + bh - 56}
                L ${pad + 14} ${pad + 56}
                L ${pad + 26} ${pad + 48} Z`}
            fill={spec.ihsColor}
            stroke={COLORS.ink}
            strokeWidth="6"
            strokeLinejoin="round"
          />
          {/* Subtle Inner IHS Bevel */}
          <rect
            x={pad + 38}
            y={pad + 34}
            width={bw - 76}
            height={bh - 68}
            rx="10"
            fill="#dfe4ec"
            stroke="#9ca4b3"
            strokeWidth="3.5"
          />
          {/* Intel Blue Accent Bar */}
          <rect
            x={cx - 56}
            y={pad + 48}
            width="112"
            height="10"
            rx="4"
            fill={spec.accentColor}
          />
          <text
            x={cx}
            y={cy - 4 + textShiftY}
            textAnchor="middle"
            fill={spec.accentColor}
            fontFamily={FONTS.sketch}
            fontSize="26"
            fontWeight="bold"
          >
            {spec.topText}
          </text>
          <text
            x={cx}
            y={cy + 36 + textShiftY}
            textAnchor="middle"
            fill={spec.textColor}
            fontFamily={FONTS.sketch}
            fontSize={fitFontSize(spec.modelText, 36, 8)}
            fontWeight="bold"
          >
            {spec.modelText}
          </text>
        </g>
      );
    }

    /* 6. 2021-2026 TALL RECTANGULAR INTEL LGA 1700 / LGA 1851 (Core 12-14th Gen & Core Ultra) */
    case "intel-rect-lga": {
      const pad = 16;
      const bw = W - pad * 2;
      const bh = H - pad * 2;
      return (
        <g>
          {/* Elongated Tall Rectangular Teal-Blue PCB */}
          <rect
            x={pad}
            y={pad}
            width={bw}
            height={bh}
            rx="14"
            fill={spec.pcbColor}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* 4 LGA 1700/1851 Side Keying Notches */}
          <circle cx={pad} cy={pad + 54} r="7" fill={COLORS.paper} stroke={COLORS.ink} strokeWidth="3.5" />
          <circle cx={pad + bw} cy={pad + 54} r="7" fill={COLORS.paper} stroke={COLORS.ink} strokeWidth="3.5" />
          <circle cx={pad} cy={pad + bh - 54} r="7" fill={COLORS.paper} stroke={COLORS.ink} strokeWidth="3.5" />
          <circle cx={pad + bw} cy={pad + bh - 54} r="7" fill={COLORS.paper} stroke={COLORS.ink} strokeWidth="3.5" />
          <Pin1Triangle x={pad + 10} y={pad + bh - 10} size={18} />
          {/* Tall Winged Rectangular Brushed Silver IHS */}
          <path
            d={`M ${pad + 30} ${pad + 20}
                L ${pad + bw - 30} ${pad + 20}
                L ${pad + bw - 22} ${pad + 58}
                L ${pad + bw - 12} ${pad + 68}
                L ${pad + bw - 12} ${pad + bh - 68}
                L ${pad + bw - 22} ${pad + bh - 58}
                L ${pad + bw - 30} ${pad + bh - 20}
                L ${pad + 30} ${pad + bh - 20}
                L ${pad + 22} ${pad + bh - 58}
                L ${pad + 12} ${pad + bh - 68}
                L ${pad + 12} ${pad + 68}
                L ${pad + 22} ${pad + 58} Z`}
            fill={spec.ihsColor}
            stroke={COLORS.ink}
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <rect
            x={pad + 32}
            y={pad + 36}
            width={bw - 64}
            height={bh - 72}
            rx="12"
            fill="#e2e7ef"
            stroke="#9da5b5"
            strokeWidth="3.5"
          />
          {/* Top Intel Blue/Cyan Bar */}
          <rect
            x={cx - 56}
            y={pad + 50}
            width="112"
            height="12"
            rx="4"
            fill={spec.secondaryAccent ?? spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="2.5"
          />
          <text
            x={cx}
            y={cy - 18 + textShiftY}
            textAnchor="middle"
            fill={spec.accentColor}
            fontFamily={FONTS.sketch}
            fontSize={fitFontSize(spec.topText, 27, 10)}
            fontWeight="bold"
          >
            {spec.topText}
          </text>
          <text
            x={cx}
            y={cy + 26 + textShiftY}
            textAnchor="middle"
            fill={spec.textColor}
            fontFamily={FONTS.sketch}
            fontSize={fitFontSize(spec.modelText, 40, 7)}
            fontWeight="bold"
          >
            {spec.modelText}
          </text>
          {spec.subTag && !smiling && (
            <SubPill text={spec.subTag} cx={cx} cy={pad + bh - 52} bg={spec.accentColor} />
          )}
        </g>
      );
    }

    /* 7. 2003-2022 AMD AM4 / AM3 CLASSIC SQUARE IHS + GOLD PGA PINS (Athlon 64, FX, Ryzen 1000-5000) */
    case "amd-am4-pga": {
      const pad = 20;
      const bw = W - pad * 2;
      const bh = H - pad * 2;
      return (
        <g>
          {/* Classic Gold PGA Pins peeking along edges */}
          {Array.from({ length: 8 }, (_, i) => {
            const p = pad + 22 + i * ((bw - 44) / 7);
            return (
              <React.Fragment key={i}>
                <line x1={p} y1="6" x2={p} y2={pad} stroke={spec.pinColor} strokeWidth="5.5" strokeLinecap="round" />
                <line x1={p} y1={H - pad} x2={p} y2={H - 6} stroke={spec.pinColor} strokeWidth="5.5" strokeLinecap="round" />
                <line x1="6" y1={p} x2={pad} y2={p} stroke={spec.pinColor} strokeWidth="5.5" strokeLinecap="round" />
                <line x1={W - pad} y1={p} x2={W - 6} y2={p} stroke={spec.pinColor} strokeWidth="5.5" strokeLinecap="round" />
              </React.Fragment>
            );
          })}
          {/* Forest-Green AM4 PCB */}
          <rect
            x={pad}
            y={pad}
            width={bw}
            height={bh}
            rx="12"
            fill={spec.pcbColor}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          <Pin1Triangle x={pad + 10} y={pad + bh - 10} size={18} />
          {/* Full Smooth Square Brushed-Silver IHS */}
          <rect
            x={pad + 18}
            y={pad + 18}
            width={bw - 36}
            height={bh - 36}
            rx="14"
            fill={spec.ihsColor}
            stroke={COLORS.ink}
            strokeWidth="6"
          />
          <rect
            x={pad + 30}
            y={pad + 30}
            width={bw - 60}
            height={bh - 60}
            rx="10"
            fill="#e1e6ee"
            stroke="#9ea6b5"
            strokeWidth="3.5"
          />
          {/* AMD Orange/Red Signature Strip */}
          <rect
            x={cx - 58}
            y={pad + 42}
            width="116"
            height="12"
            rx="4"
            fill={spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="2.5"
          />
          <text
            x={cx}
            y={cy - 8 + textShiftY}
            textAnchor="middle"
            fill={spec.accentColor}
            fontFamily={FONTS.sketch}
            fontSize="30"
            fontWeight="bold"
          >
            {spec.topText}
          </text>
          <text
            x={cx}
            y={cy + 30 + textShiftY}
            textAnchor="middle"
            fill={spec.textColor}
            fontFamily={FONTS.sketch}
            fontSize={fitFontSize(spec.modelText, 36, 8)}
            fontWeight="bold"
          >
            {spec.modelText}
          </text>
          {spec.hasX3dBadge && !smiling && (
            <SubPill text="3D V-CACHE" cx={cx} cy={pad + bh - 44} bg="#e62828" />
          )}
        </g>
      );
    }

    /* 8. 2022-2026 ICONIC AMD AM5 8-CUTOUT "OCTOPUS" IHS (Ryzen 7000 / 8000 / 9000) */
    case "amd-am5-octopus": {
      const pad = 16;
      const bw = W - pad * 2;
      const bh = H - pad * 2;
      // 8 iconic perimeter cutouts (2 per side) forming the unmistakable AM5 "octopus" IHS shape
      const l = pad + 16;
      const r = pad + bw - 16;
      const t = pad + 16;
      const b = pad + bh - 16;
      const d = 22; // notch depth
      const c1 = 0.25;
      const c2 = 0.42;
      const c3 = 0.58;
      const c4 = 0.75;
      const lx = (f: number) => l + (r - l) * f;
      const ly = (f: number) => t + (b - t) * f;

      const octopusPath = `
        M ${l + 10} ${t}
        L ${lx(c1)} ${t} L ${lx(c1)} ${t + d} L ${lx(c2)} ${t + d} L ${lx(c2)} ${t}
        L ${lx(c3)} ${t} L ${lx(c3)} ${t + d} L ${lx(c4)} ${t + d} L ${lx(c4)} ${t}
        L ${r - 10} ${t} Q ${r} ${t} ${r} ${t + 10}
        L ${r} ${ly(c1)} L ${r - d} ${ly(c1)} L ${r - d} ${ly(c2)} L ${r} ${ly(c2)}
        L ${r} ${ly(c3)} L ${r - d} ${ly(c3)} L ${r - d} ${ly(c4)} L ${r} ${ly(c4)}
        L ${r} ${b - 10} Q ${r} ${b} ${r - 10} ${b}
        L ${lx(c4)} ${b} L ${lx(c4)} ${b - d} L ${lx(c3)} ${b - d} L ${lx(c3)} ${b}
        L ${lx(c2)} ${b} L ${lx(c2)} ${b - d} L ${lx(c1)} ${b - d} L ${lx(c1)} ${b}
        L ${l + 10} ${b} Q ${l} ${b} ${l} ${b - 10}
        L ${l} ${ly(c4)} L ${l + d} ${ly(c4)} L ${l + d} ${ly(c3)} L ${l} ${ly(c3)}
        L ${l} ${ly(c2)} L ${l + d} ${ly(c2)} L ${l + d} ${ly(c1)} L ${l} ${ly(c1)}
        L ${l} ${t + 10} Q ${l} ${t} ${l + 10} ${t} Z
      `;

      // Tiny exposed gold SMD capacitor dots inside all 8 cutouts!
      const capDots: Array<[number, number]> = [
        [lx(0.335), t + 10],
        [lx(0.665), t + 10],
        [lx(0.335), b - 10],
        [lx(0.665), b - 10],
        [l + 10, ly(0.335)],
        [l + 10, ly(0.665)],
        [r - 10, ly(0.335)],
        [r - 10, ly(0.665)],
      ];

      return (
        <g>
          {/* AM5 Green-Teal PCB */}
          <rect
            x={pad}
            y={pad}
            width={bw}
            height={bh}
            rx="12"
            fill={spec.pcbColor}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          <Pin1Triangle x={pad + 8} y={pad + bh - 8} size={17} />
          {/* Exposed Gold SMD Capacitors sitting inside the 8 cutouts */}
          {capDots.map(([dx, dy], idx) => (
            <rect
              key={idx}
              x={dx - 6}
              y={dy - 4}
              width="12"
              height="8"
              rx="2"
              fill={spec.pinColor}
              stroke={COLORS.ink}
              strokeWidth="2"
            />
          ))}
          {/* Iconic 8-Cutout "Octopus" Brushed-Silver AM5 IHS */}
          <path
            d={octopusPath}
            fill={spec.ihsColor}
            stroke={COLORS.ink}
            strokeWidth="6"
            strokeLinejoin="round"
          />
          {/* Subtle Center Square Highlight */}
          <rect
            x={l + 32}
            y={t + 34}
            width={r - l - 64}
            height={b - t - 68}
            rx="10"
            fill="#e4e8f0"
            stroke="#a2aab8"
            strokeWidth="3"
          />
          <text
            x={cx}
            y={cy - 18 + textShiftY}
            textAnchor="middle"
            fill={spec.accentColor}
            fontFamily={FONTS.sketch}
            fontSize="28"
            fontWeight="bold"
          >
            {spec.topText}
          </text>
          <text
            x={cx}
            y={cy + 20 + textShiftY}
            textAnchor="middle"
            fill={spec.textColor}
            fontFamily={FONTS.sketch}
            fontSize={fitFontSize(spec.modelText, 34, 8)}
            fontWeight="bold"
          >
            {spec.modelText}
          </text>
          {spec.hasX3dBadge && !smiling && (
            <SubPill text="3D V-CACHE" cx={cx} cy={cy + 52} bg="#e62828" />
          )}
        </g>
      );
    }

    /* 9. MASSIVE HEDT / SERVER MULTI-CHIPLET MONSTER (Threadripper, EPYC, Xeon, NVIDIA Grace, IBM POWER) */
    case "hedt-monster": {
      const rail = spec.carrierRailColor ?? spec.accentColor;
      return (
        <g>
          {/* Outer Heavy Colored Carrier Frame Rail (Orange for Threadripper, Blue for Xeon, Green for Grace) */}
          <rect
            x="10"
            y="12"
            width={W - 20}
            height={H - 24}
            rx="18"
            fill={rail}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Top & Bottom Slide-In Handle Tabs */}
          <rect x={cx - 46} y="4" width="92" height="14" rx="4" fill={rail} stroke={COLORS.ink} strokeWidth="4.5" />
          <rect x={cx - 46} y={H - 18} width="92" height="14" rx="4" fill={rail} stroke={COLORS.ink} strokeWidth="4.5" />
          {/* Dark Green/Blue Server PCB */}
          <rect
            x="26"
            y="26"
            width={W - 52}
            height={H - 52}
            rx="10"
            fill={spec.pcbColor}
            stroke={COLORS.ink}
            strokeWidth="5.5"
          />
          {/* Massive Oversized Brushed-Silver IHS */}
          <rect
            x="40"
            y="38"
            width={W - 80}
            height={H - 76}
            rx="12"
            fill={spec.ihsColor}
            stroke={COLORS.ink}
            strokeWidth="6"
          />
          {/* Corner Torx Fastener Dots */}
          {[
            [56, 54],
            [W - 56, 54],
            [56, H - 54],
            [W - 56, H - 54],
          ].map(([tx, ty], i) => (
            <circle key={i} cx={tx} cy={ty} r="6.5" fill="#7c8494" stroke={COLORS.ink} strokeWidth="3" />
          ))}
          <Pin1Triangle x={46} y={H - 44} size={16} />
          <text
            x={cx}
            y={cy - 14 + textShiftY}
            textAnchor="middle"
            fill={spec.accentColor}
            fontFamily={FONTS.sketch}
            fontSize={fitFontSize(spec.topText, 30, 12)}
            fontWeight="bold"
          >
            {spec.topText}
          </text>
          <text
            x={cx}
            y={cy + 26 + textShiftY}
            textAnchor="middle"
            fill={spec.textColor}
            fontFamily={FONTS.sketch}
            fontSize={fitFontSize(spec.modelText, 40, 9)}
            fontWeight="bold"
          >
            {spec.modelText}
          </text>
          {spec.subTag && !smiling && (
            <SubPill text={spec.subTag} cx={cx} cy={H - 56} bg={spec.accentColor} />
          )}
        </g>
      );
    }

    /* 10. APPLE SILICON UNIFIED SoC (A18 Pro, M1-M5, Pro, Max, Double-Wide Ultra) */
    case "apple-silicon": {
      const pad = 16;
      const bw = W - pad * 2;
      const bh = H - pad * 2;
      const ram = spec.ramBlocks ?? 0;

      // Double-wide UltraFusion (M1/M2/M3/M4 Ultra)
      if (spec.isDoubleWide) {
        return (
          <g>
            {/* Wide Matte-Black Unified Substrate */}
            <rect
              x={pad}
              y={pad}
              width={bw}
              height={bh}
              rx="18"
              fill={spec.pcbColor}
              stroke={COLORS.ink}
              strokeWidth="7"
            />
            {/* 8 Silver Unified LPDDR Memory Modules (4 left flank, 4 right flank) */}
            {[0, 1, 2, 3].map((i) => {
              const ry = pad + 20 + i * 40;
              return (
                <React.Fragment key={i}>
                  <rect x={pad + 14} y={ry} width="46" height="30" rx="5" fill="#9ea5b3" stroke={COLORS.ink} strokeWidth="4" />
                  <rect x={pad + bw - 60} y={ry} width="46" height="30" rx="5" fill="#9ea5b3" stroke={COLORS.ink} strokeWidth="4" />
                </React.Fragment>
              );
            })}
            {/* Twin Fused Central Silicon Package with subtle UltraFusion bridge seam */}
            <rect
              x={cx - 108}
              y={pad + 22}
              width="216"
              height={bh - 44}
              rx="14"
              fill={spec.ihsColor}
              stroke="#7e8696"
              strokeWidth="4.5"
            />
            <line
              x1={cx}
              y1={pad + 26}
              x2={cx}
              y2={pad + bh - 26}
              stroke="#525866"
              strokeWidth="4"
              strokeDasharray="6 6"
            />
            <text
              x={cx}
              y={cy - 18 + textShiftY}
              textAnchor="middle"
              fill="#b8c0ce"
              fontFamily={FONTS.sketch}
              fontSize="24"
              letterSpacing="0.08em"
            >
              {spec.topText}
            </text>
            <text
              x={cx}
              y={cy + 22 + textShiftY}
              textAnchor="middle"
              fill={spec.textColor}
              fontFamily={FONTS.sketch}
              fontSize={fitFontSize(spec.modelText, 40, 8)}
              fontWeight="bold"
            >
              {spec.modelText}
            </text>
            {spec.subTag && !smiling && (
              <SubPill text={spec.subTag} cx={cx} cy={pad + bh - 38} bg="#474d5c" />
            )}
          </g>
        );
      }

      // Base M-series (2 RAM blocks on right) or Pro/Max (4 RAM blocks flanking) or A-series (0 RAM blocks)
      const dieX = ram === 2 ? pad + 18 : ram === 4 ? cx - 86 : pad + 22;
      const dieW = ram === 2 ? bw - 102 : ram === 4 ? 172 : bw - 44;
      const dieCx = dieX + dieW / 2;

      return (
        <g>
          {/* Matte-Black Apple Substrate */}
          <rect
            x={pad}
            y={pad}
            width={bw}
            height={bh}
            rx="18"
            fill={spec.pcbColor}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Base M1-M4: 2 Silver Unified RAM Modules on right */}
          {ram === 2 && (
            <>
              <rect x={pad + bw - 70} y={pad + 22} width="52" height={bh / 2 - 28} rx="6" fill="#a8b0be" stroke={COLORS.ink} strokeWidth="4.5" />
              <rect x={pad + bw - 70} y={cy + 6} width="52" height={bh / 2 - 28} rx="6" fill="#a8b0be" stroke={COLORS.ink} strokeWidth="4.5" />
            </>
          )}
          {/* M Pro / Max: 4 Silver Unified RAM Modules flanking left & right */}
          {ram === 4 && (
            <>
              <rect x={pad + 14} y={pad + 22} width="46" height={bh / 2 - 28} rx="6" fill="#a8b0be" stroke={COLORS.ink} strokeWidth="4.5" />
              <rect x={pad + 14} y={cy + 6} width="46" height={bh / 2 - 28} rx="6" fill="#a8b0be" stroke={COLORS.ink} strokeWidth="4.5" />
              <rect x={pad + bw - 60} y={pad + 22} width="46" height={bh / 2 - 28} rx="6" fill="#a8b0be" stroke={COLORS.ink} strokeWidth="4.5" />
              <rect x={pad + bw - 60} y={cy + 6} width="46" height={bh / 2 - 28} rx="6" fill="#a8b0be" stroke={COLORS.ink} strokeWidth="4.5" />
            </>
          )}
          {/* Main Matte-Slate Apple Silicon Die Package */}
          <rect
            x={dieX}
            y={pad + 22}
            width={dieW}
            height={bh - 44}
            rx="14"
            fill={spec.ihsColor}
            stroke={spec.accentColor}
            strokeWidth="4.5"
          />
          {/* Minimalist Silver Corner Shine */}
          <line
            x1={dieX + 18}
            y1={pad + 36}
            x2={dieX + 54}
            y2={pad + 36}
            stroke="#8f97a6"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <text
            x={dieCx}
            y={cy - 14 + textShiftY}
            textAnchor="middle"
            fill="#b8c0ce"
            fontFamily={FONTS.sketch}
            fontSize="24"
            letterSpacing="0.08em"
          >
            {spec.topText}
          </text>
          <text
            x={dieCx}
            y={cy + 28 + textShiftY}
            textAnchor="middle"
            fill={spec.textColor}
            fontFamily={FONTS.sketch}
            fontSize={fitFontSize(spec.modelText, 44, 6)}
            fontWeight="bold"
          >
            {spec.modelText}
          </text>
        </g>
      );
    }

    /* 11. MODERN MOBILE / ARM / RISC-V BGA SoC (Snapdragon, Dimensity, Exynos, Tensor, Kirin, Tegra, ARM, RISC-V) */
    case "mobile-soc":
    default: {
      const pad = 18;
      const bw = W - pad * 2;
      const bh = H - pad * 2;
      return (
        <g>
          {/* Subtle Metallic BGA Contact Dots around Substrate Perimeter */}
          {Array.from({ length: 6 }, (_, i) => {
            const px = pad + 26 + i * ((bw - 52) / 5);
            const py = pad + 26 + i * ((bh - 52) / 5);
            return (
              <React.Fragment key={i}>
                <circle cx={px} cy="8" r="4" fill={spec.pinColor} stroke={COLORS.ink} strokeWidth="2.5" />
                <circle cx={px} cy={H - 8} r="4" fill={spec.pinColor} stroke={COLORS.ink} strokeWidth="2.5" />
                <circle cx="8" cy={py} r="4" fill={spec.pinColor} stroke={COLORS.ink} strokeWidth="2.5" />
                <circle cx={W - 8} cy={py} r="4" fill={spec.pinColor} stroke={COLORS.ink} strokeWidth="2.5" />
              </React.Fragment>
            );
          })}
          {/* Matte-Black BGA Substrate */}
          <rect
            x={pad}
            y={pad}
            width={bw}
            height={bh}
            rx="20"
            fill={spec.pcbColor}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Inner Molded Epoxy Package */}
          <rect
            x={pad + 14}
            y={pad + 14}
            width={bw - 28}
            height={bh - 28}
            rx="14"
            fill={spec.ihsColor}
            stroke={spec.accentColor}
            strokeWidth="5"
          />
          {/* Brand-Signature Visual Accents */}
          {spec.hasGoogleColors ? (
            /* Google Tensor 4-Color Bar */
            <g>
              <rect x={cx - 64} y={pad + 28} width="30" height="12" rx="4" fill="#4285f4" />
              <rect x={cx - 30} y={pad + 28} width="30" height="12" rx="4" fill="#ea4335" />
              <rect x={cx + 4} y={pad + 28} width="30" height="12" rx="4" fill="#fbbc05" />
              <rect x={cx + 38} y={pad + 28} width="30" height="12" rx="4" fill="#34a853" />
            </g>
          ) : spec.brand === "mediatek" ? (
            /* MediaTek Signature Amber-Gold Diagonal Corner Slash */
            <polygon
              points={`${pad + bw - 82},${pad + 16} ${pad + bw - 26},${pad + 16} ${pad + bw - 16},${pad + 26} ${pad + bw - 16},${pad + 78}`}
              fill={spec.accentColor}
            />
          ) : spec.brand === "huawei" ? (
            /* Huawei Kirin Crimson + Imperial Gold Dual Bar */
            <g>
              <rect x={cx - 62} y={pad + 28} width="124" height="9" rx="4" fill={spec.accentColor} />
              <rect x={cx - 46} y={pad + 41} width="92" height="5" rx="2.5" fill={spec.secondaryAccent ?? "#e0b354"} />
            </g>
          ) : (
            /* Clean Top Brand Accent Bar (Snapdragon Red, Exynos Royal Blue, ARM Cyan, RISC-V Gold, Tegra Green) */
            <rect
              x={cx - 60}
              y={pad + 28}
              width="120"
              height="12"
              rx="5"
              fill={spec.accentColor}
            />
          )}
          {/* Pin-1 Corner Dot */}
          <circle cx={pad + 30} cy={pad + bh - 30} r="6" fill={spec.accentColor} />
          <text
            x={cx}
            y={cy - 4 + textShiftY}
            textAnchor="middle"
            fill={spec.accentColor}
            fontFamily={FONTS.sketch}
            fontSize={fitFontSize(spec.topText, 28, 10)}
            fontWeight="bold"
            letterSpacing="0.04em"
          >
            {spec.topText}
          </text>
          <text
            x={cx}
            y={cy + 36 + textShiftY}
            textAnchor="middle"
            fill={spec.textColor}
            fontFamily={FONTS.sketch}
            fontSize={fitFontSize(spec.modelText, 40, 7)}
            fontWeight="bold"
          >
            {spec.modelText}
          </text>
          {spec.subTag && !smiling && (
            <SubPill text={spec.subTag} cx={cx} cy={pad + bh - 34} bg={spec.accentColor} />
          )}
        </g>
      );
    }
  }
};
