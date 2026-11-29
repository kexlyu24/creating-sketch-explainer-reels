import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../theme";
import { resolveCpuSpec } from "./cpuCatalog";
import { renderCpuBody } from "./cpuRenderer";
import { GpuDesignSpec, resolveGpuSpec } from "./gpuCatalog";

export { matchCpuModel, resolveCpuSpec } from "./cpuCatalog";
export type { CpuBrand, CpuDesignSpec, CpuSilhouette } from "./cpuCatalog";
export { matchGpuModel, resolveGpuSpec } from "./gpuCatalog";
export type { GpuBrand, GpuDesignSpec, GpuSilhouette } from "./gpuCatalog";

/* -------------------------------------------------------------------------- */
/* Reusable Hand-Drawn GPU Sub-Elements                                       */
/* -------------------------------------------------------------------------- */

const AxialFan: React.FC<{
  cx: number;
  cy: number;
  r: number;
  spinDeg: number;
  ringColor: string;
  ringWidth?: number;
  hubColor: string;
  hubText?: string;
  hubTextColor?: string;
  bladeCount?: number;
  bladeColor?: string;
}> = ({
  cx,
  cy,
  r,
  spinDeg,
  ringColor,
  ringWidth = 6,
  hubColor,
  hubText,
  hubTextColor = COLORS.white,
  bladeCount = 7,
  bladeColor = "#5e636e",
}) => {
  const step = 360 / bladeCount;
  const blades = Array.from({ length: bladeCount }, (_, i) => i * step);
  const hubR = Math.max(12, Math.round(r * 0.28));

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <circle r={r} fill="#181a20" stroke={ringColor} strokeWidth={ringWidth} />
      <circle r={r - 5} fill="none" stroke="#2c303a" strokeWidth="2.5" />
      <g transform={`rotate(${spinDeg})`}>
        {blades.map((deg) => (
          <path
            key={deg}
            d={`M 0 0 Q ${Math.round(r * 0.34)} ${-Math.round(r * 0.44)} ${Math.round(r * 0.78)} ${-Math.round(r * 0.22)}`}
            stroke={bladeColor}
            strokeWidth={r > 55 ? 6 : 5}
            strokeLinecap="round"
            fill="none"
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
      <circle r={hubR} fill={hubColor} stroke={COLORS.ink} strokeWidth="4" />
      {hubText && (
        <text
          x="0"
          y={Math.round(hubR * 0.38)}
          textAnchor="middle"
          fill={hubTextColor}
          fontFamily={FONTS.sketch}
          fontSize={Math.round(hubR * 1.15)}
          fontWeight="bold"
        >
          {hubText}
        </text>
      )}
    </g>
  );
};

const BlowerFan: React.FC<{
  cx: number;
  cy: number;
  r: number;
  spinDeg: number;
  ringColor: string;
  hubColor: string;
  bladeColor?: string;
}> = ({
  cx,
  cy,
  r,
  spinDeg,
  ringColor,
  hubColor,
  bladeColor = "#6f7582",
}) => {
  const blades = Array.from({ length: 12 }, (_, i) => i * 30);
  const innerR = Math.round(r * 0.42);
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <circle r={r} fill="#14161b" stroke={ringColor} strokeWidth="6" />
      <g transform={`rotate(${spinDeg})`}>
        {blades.map((deg) => (
          <line
            key={deg}
            x1={innerR - 2}
            y1="0"
            x2={r - 7}
            y2="-9"
            stroke={bladeColor}
            strokeWidth="4.5"
            strokeLinecap="round"
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
      <circle r={innerR} fill={hubColor} stroke={COLORS.ink} strokeWidth="4.5" />
      <circle r={Math.round(innerR * 0.38)} fill="#1c1f26" />
    </g>
  );
};

const PassiveHeatsink: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  fill?: string;
  finColor?: string;
}> = ({ x, y, w, h, fill = "#c8cfd9", finColor = "#4e5461" }) => {
  const count = Math.max(6, Math.floor(w / 14));
  const step = w / count;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="8"
        fill={fill}
        stroke={COLORS.ink}
        strokeWidth="5.5"
      />
      {Array.from({ length: count - 1 }, (_, i) => {
        const fx = x + step * (i + 1);
        return (
          <line
            key={i}
            x1={fx}
            y1={y + 5}
            x2={fx}
            y2={y + h - 5}
            stroke={finColor}
            strokeWidth="3.5"
          />
        );
      })}
    </g>
  );
};

const ShroudBadge: React.FC<{
  text: string;
  x: number;
  y: number;
  bg?: string;
  textColor?: string;
  borderColor?: string;
  fontSize?: number;
}> = ({
  text,
  x,
  y,
  bg = "#16181e",
  textColor = COLORS.white,
  borderColor = COLORS.ink,
  fontSize = 23,
}) => {
  if (!text) return null;
  const padX = 12;
  const estW = Math.max(76, text.length * (fontSize * 0.58) + padX * 2);
  const h = fontSize + 12;
  return (
    <g transform={`translate(${x - estW / 2}, ${y - h / 2})`}>
      <rect
        x="0"
        y="0"
        width={estW}
        height={h}
        rx="6"
        fill={bg}
        stroke={borderColor}
        strokeWidth="3.5"
      />
      <text
        x={estW / 2}
        y={h * 0.72}
        textAnchor="middle"
        fill={textColor}
        fontFamily={FONTS.sketch}
        fontSize={fontSize}
        letterSpacing="0.04em"
      >
        {text}
      </text>
    </g>
  );
};

/* -------------------------------------------------------------------------- */
/* Silhouette-Specific Shroud Renderer                                        */
/* -------------------------------------------------------------------------- */

const renderSilhouetteBody = (
  spec: GpuDesignSpec,
  fanSpin: number,
  showBadge: boolean
): React.ReactNode => {
  const { width: W, height: H, silhouette } = spec;
  const bodyX = 28;
  const bodyY = 20;
  const bodyW = W - 40;
  const bodyH = H - 36;
  const cy = bodyY + bodyH / 2;

  switch (silhouette) {
    /* 1. 1995-2004 RETRO EXPOSED PCB (GeForce 256, ATI 9800 Pro, Intel i740) */
    case "retro-pcb": {
      const centerX = bodyX + bodyW * 0.52;
      const vramBoxes = [
        [centerX - 115, bodyY + 18],
        [centerX - 115, bodyY + bodyH - 46],
        [centerX + 75, bodyY + 18],
        [centerX + 75, bodyY + bodyH - 46],
      ];
      return (
        <g>
          {/* Exposed colored PCB */}
          <rect
            x={bodyX}
            y={bodyY + 4}
            width={bodyW}
            height={bodyH - 4}
            rx="8"
            fill={spec.pcbColor}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Classic VGA port nub on left bracket */}
          <rect
            x="2"
            y={cy - 22}
            width="14"
            height="44"
            rx="3"
            fill="#2865c4"
            stroke={COLORS.ink}
            strokeWidth="4.5"
          />
          {/* Gold circuit traces */}
          <path
            d={`M ${bodyX + 18} ${bodyY + 34} L ${bodyX + 82} ${bodyY + 34} L ${bodyX + 102} ${bodyY + 54}
                M ${bodyX + 18} ${bodyY + bodyH - 24} L ${bodyX + 76} ${bodyY + bodyH - 24} L ${bodyX + 94} ${bodyY + bodyH - 44}
                M ${bodyX + bodyW - 22} ${bodyY + 38} L ${bodyX + bodyW - 70} ${bodyY + 38} L ${bodyX + bodyW - 88} ${bodyY + 58}
                M ${bodyX + bodyW - 22} ${bodyY + bodyH - 28} L ${bodyX + bodyW - 66} ${bodyY + bodyH - 28}`}
            stroke="#e8c468"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          {/* Capacitors */}
          {[
            [bodyX + 34, bodyY + 62],
            [bodyX + 34, bodyY + 94],
            [bodyX + bodyW - 34, bodyY + 64],
            [bodyX + bodyW - 34, bodyY + 96],
          ].map(([cx, py], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={py}
              r="9"
              fill="#d5dae2"
              stroke={COLORS.ink}
              strokeWidth="3.5"
            />
          ))}
          {/* Exposed black VRAM chips */}
          {vramBoxes.map(([vx, vy], idx) => (
            <rect
              key={idx}
              x={vx}
              y={vy}
              width="38"
              height="26"
              rx="3"
              fill="#1c1f26"
              stroke={COLORS.ink}
              strokeWidth="4"
            />
          ))}
          {/* Center tiny fan OR passive finned heatsink */}
          {spec.fanStyle === "passive" ? (
            <PassiveHeatsink
              x={centerX - 58}
              y={cy - 44}
              w={116}
              h={88}
              fill={spec.secondaryFill}
            />
          ) : (
            <g>
              <rect
                x={centerX - 56}
                y={cy - 52}
                width="112"
                height="104"
                rx="14"
                fill={spec.secondaryFill}
                stroke={COLORS.ink}
                strokeWidth="5.5"
              />
              <AxialFan
                cx={centerX}
                cy={cy}
                r={40}
                spinDeg={fanSpin * 1.1}
                ringColor={COLORS.ink}
                ringWidth={5}
                hubColor={spec.hubColor}
                bladeCount={6}
              />
            </g>
          )}
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={bodyX + bodyW - 76}
              y={bodyY + bodyH - 20}
              bg="#1a1d24"
              textColor="#f5e39e"
              fontSize={19}
            />
          )}
        </g>
      );
    }

    /* 2. COMPACT LOW-PROFILE / MINI SINGLE-FAN OR PASSIVE (GT 710, GT 1030, GTX 1050, RX 6400, Arc A380) */
    case "mini-single": {
      return (
        <g>
          {/* Exposed PCB strip at bottom */}
          <rect
            x={bodyX}
            y={bodyY + 8}
            width={bodyW}
            height={bodyH - 8}
            rx="10"
            fill={spec.pcbColor}
            stroke={COLORS.ink}
            strokeWidth="6.5"
          />
          {spec.fanStyle === "passive" ? (
            <>
              <PassiveHeatsink
                x={bodyX + 26}
                y={bodyY + 18}
                w={bodyW - 56}
                h={bodyH - 34}
                fill="#30343e"
                finColor="#7a818f"
              />
              <rect
                x={bodyX + 26}
                y={bodyY + 18}
                width={bodyW - 56}
                height="16"
                rx="4"
                fill={spec.accentColor}
                stroke={COLORS.ink}
                strokeWidth="4"
              />
            </>
          ) : (
            <>
              {/* Compact angular shroud */}
              <path
                d={`M ${bodyX + 6} ${bodyY + 10}
                    L ${bodyX + bodyW - 14} ${bodyY + 10}
                    L ${bodyX + bodyW - 2} ${bodyY + 34}
                    L ${bodyX + bodyW - 2} ${bodyY + bodyH - 12}
                    L ${bodyX + 6} ${bodyY + bodyH - 12} Z`}
                fill={spec.bodyFill}
                stroke={COLORS.ink}
                strokeWidth="6.5"
                strokeLinejoin="round"
              />
              {/* Accent stripe */}
              <rect
                x={bodyX + 16}
                y={bodyY + 16}
                width={bodyW - 44}
                height="14"
                rx="4"
                fill={spec.accentColor}
                stroke={COLORS.ink}
                strokeWidth="3.5"
              />
              <AxialFan
                cx={bodyX + bodyW * 0.44}
                cy={cy + 6}
                r={52}
                spinDeg={fanSpin}
                ringColor={spec.fanRingColor}
                hubColor={spec.hubColor}
                bladeCount={7}
              />
              {/* Side vent bars */}
              {[0, 1, 2].map((i) => (
                <line
                  key={i}
                  x1={bodyX + bodyW - 58}
                  y1={cy - 18 + i * 18}
                  x2={bodyX + bodyW - 18}
                  y2={cy - 18 + i * 18}
                  stroke={spec.secondaryFill}
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              ))}
            </>
          )}
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={bodyX + bodyW - 70}
              y={bodyY + bodyH - 22}
              bg="#16181e"
              textColor={COLORS.white}
              borderColor={spec.accentColor}
              fontSize={20}
            />
          )}
        </g>
      );
    }

    /* 3. CLASSIC BLOWER ERA (FX 5800, 8800 GTX, GTX 280/480, HD 5870/7970, RX 480) */
    case "classic-blower": {
      const fanCx = bodyX + bodyW - 84;
      return (
        <g>
          {/* SLI / CrossFire bridge finger on top-left */}
          <rect
            x={bodyX + 26}
            y={bodyY - 12}
            width="54"
            height="14"
            rx="3"
            fill={COLORS.highlightYellow}
            stroke={COLORS.ink}
            strokeWidth="4.5"
          />
          {/* Optional FX 5800 "Dustbuster" copper heatpipe duct */}
          {spec.hasTopHeatpipe && (
            <path
              d={`M ${bodyX + 90} ${bodyY + 2} C ${bodyX + 90} ${bodyY - 18}, ${bodyX + 245} ${bodyY - 18}, ${bodyX + 245} ${bodyY + 2}`}
              stroke="#d68542"
              strokeWidth="12"
              fill="none"
              strokeLinecap="round"
            />
          )}
          {/* Main boxy shroud */}
          <rect
            x={bodyX}
            y={bodyY}
            width={bodyW}
            height={bodyH}
            rx="10"
            fill={spec.bodyFill}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Colored PCB edge peeking at bottom */}
          <rect
            x={bodyX + 4}
            y={bodyY + bodyH - 12}
            width={bodyW - 8}
            height="10"
            fill={spec.pcbColor}
          />
          {/* Iconic bold brand accent stripe */}
          <path
            d={`M ${bodyX + 18} ${bodyY + 14} L ${bodyX + bodyW - 150} ${bodyY + 14} L ${bodyX + bodyW - 172} ${bodyY + 38} L ${bodyX + 18} ${bodyY + 38} Z`}
            fill={spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Optional exposed grille window (GTX 480 / HD 5870) */}
          {spec.hasVents ? (
            <PassiveHeatsink
              x={bodyX + 34}
              y={bodyY + 52}
              w={195}
              h={62}
              fill="#7c8391"
              finColor="#2a2d35"
            />
          ) : (
            <g>
              <rect
                x={bodyX + 30}
                y={bodyY + 54}
                width={205}
                height={58}
                rx="8"
                fill={spec.secondaryFill}
                stroke={COLORS.ink}
                strokeWidth="4.5"
              />
              <line
                x1={bodyX + 48}
                y1={bodyY + 74}
                x2={bodyX + 216}
                y2={bodyY + 74}
                stroke={spec.accentColor}
                strokeWidth="6"
                strokeLinecap="round"
              />
              <line
                x1={bodyX + 48}
                y1={bodyY + 94}
                x2={bodyX + 178}
                y2={bodyY + 94}
                stroke="#9ba3b0"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </g>
          )}
          {/* Right-side radial squirrel-cage blower fan */}
          <BlowerFan
            cx={fanCx}
            cy={cy}
            r={56}
            spinDeg={fanSpin * 1.4}
            ringColor={spec.fanRingColor}
            hubColor={spec.hubColor}
          />
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={bodyX + 132}
              y={bodyY + bodyH - 28}
              bg="#14161b"
              textColor={COLORS.white}
              borderColor={spec.accentColor}
              fontSize={22}
            />
          )}
        </g>
      );
    }

    /* 4. GTX 700/900/1000 & TITAN LEGENDARY SILVER NVTTM BLOWER (GTX 780 / 980 / 1080 Ti) */
    case "gtx-nvttm": {
      const fanCx = bodyX + bodyW - 86;
      return (
        <g>
          {/* Neon Green GEFORCE GTX Top Light Bar */}
          <rect
            x={bodyX + 28}
            y={bodyY - 12}
            width={bodyW - 110}
            height="18"
            rx="5"
            fill={spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="5"
          />
          {/* Main Brushed Silver Angular Shroud */}
          <rect
            x={bodyX}
            y={bodyY + 4}
            width={bodyW}
            height={bodyH - 4}
            rx="12"
            fill={spec.bodyFill}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Iconic Low-Poly Geometric Facet Bevels (Pascal 1080 Ti look!) */}
          <polygon
            points={`${bodyX + 18},${bodyY + 18} ${bodyX + 250},${bodyY + 18} ${bodyX + 295},${cy} ${bodyX + 250},${bodyY + bodyH - 14} ${bodyX + 18},${bodyY + bodyH - 14}`}
            fill={spec.secondaryFill}
            stroke={COLORS.ink}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <polygon
            points={`${bodyX + 295},${cy} ${bodyX + 335},${bodyY + 14} ${bodyX + bodyW - 14},${bodyY + 14} ${bodyX + bodyW - 14},${bodyY + bodyH - 14} ${bodyX + 335},${bodyY + bodyH - 14}`}
            fill={spec.bodyFill}
            stroke={COLORS.ink}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Clear Acrylic Heatsink Fin Window on Left */}
          <PassiveHeatsink
            x={bodyX + 38}
            y={bodyY + 32}
            w={195}
            h={72}
            fill="#b8c0cc"
            finColor="#3e434f"
          />
          {/* Crisp Diagonal Shine Streak across window */}
          <line
            x1={bodyX + 64}
            y1={bodyY + 38}
            x2={bodyX + 46}
            y2={bodyY + 98}
            stroke={COLORS.white}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line
            x1={bodyX + 82}
            y1={bodyY + 38}
            x2={bodyX + 64}
            y2={bodyY + 98}
            stroke={COLORS.white}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Iconic Right-Side Blower Fan */}
          <BlowerFan
            cx={fanCx}
            cy={cy + 2}
            r={58}
            spinDeg={fanSpin * 1.3}
            ringColor={COLORS.ink}
            hubColor={spec.hubColor}
          />
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={bodyX + 136}
              y={bodyY + bodyH - 26}
              bg="#16181e"
              textColor={COLORS.white}
              borderColor={spec.accentColor}
              fontSize={22}
            />
          )}
        </g>
      );
    }

    /* 5. SLEEK COMPACT DUAL-FAN (RTX 4060, RTX 3060, RTX 5060, GTX 1660, RX 580) */
    case "compact-dual": {
      const f1 = bodyX + bodyW * 0.25;
      const f2 = bodyX + bodyW * 0.75;
      return (
        <g>
          {/* Top Brand LED Bar */}
          <rect
            x={bodyX + 28}
            y={bodyY - 10}
            width={bodyW - 84}
            height="16"
            rx="5"
            fill={spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="4.5"
          />
          {/* Sculpted Chamfered Dual-Fan Shroud */}
          <path
            d={`M ${bodyX + 12} ${bodyY + 4}
                L ${bodyX + bodyW - 14} ${bodyY + 4}
                L ${bodyX + bodyW} ${bodyY + 22}
                L ${bodyX + bodyW} ${bodyY + bodyH - 18}
                L ${bodyX + bodyW - 16} ${bodyY + bodyH}
                L ${bodyX + 12} ${bodyY + bodyH}
                L ${bodyX} ${bodyY + bodyH - 14}
                L ${bodyX} ${bodyY + 16} Z`}
            fill={spec.bodyFill}
            stroke={COLORS.ink}
            strokeWidth="7"
            strokeLinejoin="round"
          />
          {/* Geometric Diagonal Silver/Gunmetal Armor Slash across center */}
          <polygon
            points={`${bodyX + bodyW * 0.42},${bodyY + 8} ${bodyX + bodyW * 0.58},${bodyY + 8} ${bodyX + bodyW * 0.52},${bodyY + bodyH - 4} ${bodyX + bodyW * 0.36},${bodyY + bodyH - 4}`}
            fill={spec.secondaryFill}
            stroke={COLORS.ink}
            strokeWidth="4.5"
          />
          {/* Diagonal Corner Accent Chevrons */}
          <line
            x1={bodyX + 16}
            y1={bodyY + 22}
            x2={bodyX + 46}
            y2={bodyY + 22}
            stroke={spec.hasWhiteCornerLeds ? COLORS.white : spec.frameColor}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <line
            x1={bodyX + bodyW - 46}
            y1={bodyY + bodyH - 16}
            x2={bodyX + bodyW - 16}
            y2={bodyY + bodyH - 16}
            stroke={spec.hasWhiteCornerLeds ? COLORS.white : spec.accentColor}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Twin High-Contrast Axial Fans */}
          <AxialFan
            cx={f1}
            cy={cy + 3}
            r={54}
            spinDeg={fanSpin}
            ringColor={spec.fanRingColor}
            ringWidth={6}
            hubColor={spec.hubColor}
            bladeCount={7}
          />
          <AxialFan
            cx={f2}
            cy={cy + 3}
            r={54}
            spinDeg={-fanSpin}
            ringColor={spec.fanRingColor}
            ringWidth={6}
            hubColor={spec.hubColor}
            bladeCount={7}
          />
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={bodyX + bodyW / 2}
              y={cy + 3}
              bg="#14161b"
              textColor={COLORS.white}
              borderColor={spec.accentColor}
              fontSize={20}
            />
          )}
        </g>
      );
    }

    /* 6. RTX 20-SERIES "GAS STOVE" FOUNDERS EDITION (RTX 2060-2080 Ti, Titan RTX) */
    case "rtx20-stove": {
      const f1 = bodyX + 108;
      const f2 = bodyX + bodyW - 108;
      return (
        <g>
          {/* Glowing Green / Gold Top Strip */}
          <rect
            x={bodyX + 40}
            y={bodyY - 13}
            width={bodyW - 80}
            height="20"
            rx="6"
            fill={spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="5"
          />
          {/* Thick Rounded Brushed-Silver (or Gold) Outer Perimeter Unibody */}
          <rect
            x={bodyX}
            y={bodyY + 2}
            width={bodyW}
            height={bodyH - 2}
            rx="24"
            fill={spec.frameColor}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Recessed Matte Black Inner Plate */}
          <rect
            x={bodyX + 16}
            y={bodyY + 18}
            width={bodyW - 32}
            height={bodyH - 34}
            rx="16"
            fill={spec.bodyFill}
            stroke={COLORS.ink}
            strokeWidth="5"
          />
          {/* Signature Horizontal Silver Center Bridge Bar */}
          <rect
            x={bodyX + bodyW / 2 - 64}
            y={bodyY + 16}
            width="128"
            height={bodyH - 30}
            rx="8"
            fill="#14161b"
            stroke={spec.frameColor}
            strokeWidth="5"
          />
          {/* Twin Large Symmetric "Gas Stove" Axial Fans */}
          <AxialFan
            cx={f1}
            cy={cy + 1}
            r={62}
            spinDeg={fanSpin}
            ringColor={spec.frameColor}
            ringWidth={6}
            hubColor={spec.hubColor}
            bladeCount={9}
          />
          <AxialFan
            cx={f2}
            cy={cy + 1}
            r={62}
            spinDeg={fanSpin}
            ringColor={spec.frameColor}
            ringWidth={6}
            hubColor={spec.hubColor}
            bladeCount={9}
          />
          {/* Center Etched RTX 20xx Branding */}
          {showBadge && (
            <g>
              <text
                x={bodyX + bodyW / 2}
                y={cy - 4}
                textAnchor="middle"
                fill={spec.frameColor}
                fontFamily={FONTS.sketch}
                fontSize="26"
                fontWeight="bold"
              >
                {spec.badge.split(" ")[0]}
              </text>
              <text
                x={bodyX + bodyW / 2}
                y={cy + 28}
                textAnchor="middle"
                fill={COLORS.white}
                fontFamily={FONTS.sketch}
                fontSize="28"
                fontWeight="bold"
              >
                {spec.badge.split(" ").slice(1).join(" ") || "FE"}
              </text>
            </g>
          )}
        </g>
      );
    }

    /* 7. RTX 30-SERIES AMPERE ICONIC HOURGLASS X-FRAME (3060 Ti / 3070 / 3080 / 3090) */
    case "rtx30-hourglass": {
      const midX = bodyX + bodyW / 2;
      const isSingleFront = spec.hasFlowThroughV;
      return (
        <g>
          {/* Green GEFORCE RTX Top Bar */}
          <rect
            x={bodyX + 34}
            y={bodyY - 12}
            width={bodyW - 68}
            height="18"
            rx="5"
            fill={spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="5"
          />
          {/* Main Matte-Black Heatsink Core */}
          <rect
            x={bodyX}
            y={bodyY + 2}
            width={bodyW}
            height={bodyH - 2}
            rx="16"
            fill={spec.bodyFill}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Exposed Dense V-Shaped Black Heatsink Fins */}
          {Array.from({ length: 16 }, (_, i) => {
            const x = bodyX + 20 + i * ((bodyW - 40) / 15);
            return (
              <line
                key={i}
                x1={x}
                y1={bodyY + 12}
                x2={x}
                y2={bodyY + bodyH - 12}
                stroke="#323640"
                strokeWidth="3.5"
              />
            );
          })}
          {/* Signature Silver/Titanium Hourglass X-Frame Ribbons */}
          <path
            d={`M ${bodyX + 10} ${bodyY + 12}
                L ${midX - 58} ${bodyY + 12}
                L ${midX} ${cy - 22}
                L ${midX + 58} ${bodyY + 12}
                L ${bodyX + bodyW - 10} ${bodyY + 12}`}
            stroke={spec.frameColor}
            strokeWidth="16"
            fill="none"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d={`M ${bodyX + 10} ${bodyY + bodyH - 12}
                L ${midX - 58} ${bodyY + bodyH - 12}
                L ${midX} ${cy + 22}
                L ${midX + 58} ${bodyY + bodyH - 12}
                L ${bodyX + bodyW - 10} ${bodyY + bodyH - 12}`}
            stroke={spec.frameColor}
            strokeWidth="16"
            fill="none"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* Outer Metallic Frame Outline */}
          <rect
            x={bodyX}
            y={bodyY + 2}
            width={bodyW}
            height={bodyH - 2}
            rx="16"
            fill="none"
            stroke={spec.frameColor}
            strokeWidth="9"
          />
          <rect
            x={bodyX}
            y={bodyY + 2}
            width={bodyW}
            height={bodyH - 2}
            rx="16"
            fill="none"
            stroke={COLORS.ink}
            strokeWidth="6"
          />
          {/* Left Front Axial Fan */}
          <AxialFan
            cx={bodyX + 112}
            cy={cy + 2}
            r={spec.isFlagshipThick ? 68 : 60}
            spinDeg={fanSpin}
            ringColor={spec.frameColor}
            ringWidth={6}
            hubColor={spec.hubColor}
            bladeCount={9}
          />
          {/* Right Side: Second Front Fan (3060 Ti/3070) OR Exposed Flow-Through V-Fin Array (3080/3090) */}
          {isSingleFront ? (
            <g>
              <rect
                x={bodyX + bodyW - 188}
                y={bodyY + 26}
                width="162"
                height={bodyH - 50}
                rx="14"
                fill="#15171c"
                stroke={spec.frameColor}
                strokeWidth="5"
              />
              {Array.from({ length: 9 }, (_, i) => {
                const fx = bodyX + bodyW - 174 + i * 17;
                return (
                  <path
                    key={i}
                    d={`M ${fx} ${bodyY + 34} L ${fx + 10} ${cy} L ${fx} ${bodyY + bodyH - 32}`}
                    stroke="#525866"
                    strokeWidth="4"
                    fill="none"
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          ) : (
            <AxialFan
              cx={bodyX + bodyW - 112}
              cy={cy + 2}
              r={60}
              spinDeg={-fanSpin}
              ringColor={spec.frameColor}
              ringWidth={6}
              hubColor={spec.hubColor}
              bladeCount={9}
            />
          )}
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={midX}
              y={cy + 2}
              bg="#14161b"
              textColor={COLORS.white}
              borderColor={spec.frameColor}
              fontSize={21}
            />
          )}
        </g>
      );
    }

    /* 8. RTX 40-SERIES ADA LOVELACE SCULPTED FE (4060 Ti / 4070 / 4070 Super / 4080 / 4090) */
    case "rtx40-flow": {
      const midX = bodyX + bodyW / 2;
      const isBrick = spec.hasFlowThroughV;
      return (
        <g>
          {/* Sleek Recessed Top Edge Light Bar */}
          <rect
            x={bodyX + 54}
            y={bodyY - 12}
            width={bodyW - 108}
            height="16"
            rx="6"
            fill={spec.isStealthBlack ? COLORS.white : spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="4.5"
          />
          {/* Chunky Pill-Rounded Outer Gunmetal / Champagne / Stealth-Black Shell */}
          <rect
            x={bodyX}
            y={bodyY}
            width={bodyW}
            height={bodyH}
            rx={spec.isFlagshipThick ? 34 : 26}
            fill={spec.bodyFill}
            stroke={spec.frameColor}
            strokeWidth={spec.isFlagshipThick ? 14 : 11}
          />
          <rect
            x={bodyX}
            y={bodyY}
            width={bodyW}
            height={bodyH}
            rx={spec.isFlagshipThick ? 34 : 26}
            fill="none"
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Sweeping Curved Ada Hourglass Ribbons */}
          <path
            d={`M ${bodyX + 26} ${bodyY + 12}
                C ${midX - 50} ${bodyY + 12}, ${midX - 30} ${cy - 20}, ${midX} ${cy - 20}
                C ${midX + 30} ${cy - 20}, ${midX + 50} ${bodyY + 12}, ${bodyX + bodyW - 26} ${bodyY + 12}`}
            stroke={spec.frameColor}
            strokeWidth={spec.isFlagshipThick ? 18 : 14}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={`M ${bodyX + 26} ${bodyY + bodyH - 12}
                C ${midX - 50} ${bodyY + bodyH - 12}, ${midX - 30} ${cy + 20}, ${midX} ${cy + 20}
                C ${midX + 30} ${cy + 20}, ${midX + 50} ${bodyY + bodyH - 12}, ${bodyX + bodyW - 26} ${bodyY + bodyH - 12}`}
            stroke={spec.frameColor}
            strokeWidth={spec.isFlagshipThick ? 18 : 14}
            fill="none"
            strokeLinecap="round"
          />
          {/* Left Huge Axial Fan */}
          <AxialFan
            cx={bodyX + (isBrick ? 126 : 114)}
            cy={cy}
            r={spec.isFlagshipThick ? 74 : 60}
            spinDeg={fanSpin}
            ringColor={spec.frameColor}
            ringWidth={6}
            hubColor={spec.hubColor}
            bladeCount={7}
          />
          {/* Right Side: Giant Exposed Flow-Through Fin Cavern (4080/4090) OR Second Fan (4060 Ti/4070) */}
          {isBrick ? (
            <g>
              <rect
                x={bodyX + bodyW - 204}
                y={bodyY + 26}
                width="174"
                height={bodyH - 52}
                rx="22"
                fill="#14161b"
                stroke={spec.frameColor}
                strokeWidth="5"
              />
              {Array.from({ length: 10 }, (_, i) => {
                const fx = bodyX + bodyW - 188 + i * 16;
                return (
                  <path
                    key={i}
                    d={`M ${fx} ${bodyY + 34} L ${fx + 10} ${cy} L ${fx} ${bodyY + bodyH - 34}`}
                    stroke="#5a5e6b"
                    strokeWidth="4"
                    fill="none"
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          ) : (
            <AxialFan
              cx={bodyX + bodyW - 114}
              cy={cy}
              r={60}
              spinDeg={-fanSpin}
              ringColor={spec.frameColor}
              ringWidth={6}
              hubColor={spec.hubColor}
              bladeCount={7}
            />
          )}
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={midX}
              y={cy}
              bg="#14161b"
              textColor={COLORS.white}
              borderColor={spec.isStealthBlack ? "#7c8494" : spec.frameColor}
              fontSize={21}
            />
          )}
        </g>
      );
    }

    /* 9. RTX 50-SERIES BLACKWELL DOUBLE FLOW-THROUGH (RTX 5070 / 5080 / 5090) */
    case "rtx50-double-flow": {
      const midX = bodyX + bodyW / 2;
      const f1 = bodyX + 124;
      const f2 = bodyX + bodyW - 124;
      return (
        <g>
          {/* Sleek Centered White GEFORCE RTX LED Top Accent */}
          <rect
            x={midX - 96}
            y={bodyY - 12}
            width="192"
            height="16"
            rx="6"
            fill={COLORS.white}
            stroke={COLORS.ink}
            strokeWidth="4.5"
          />
          {/* Ultra-Sleek 2-Slot Rounded Capsule Dark-Gunmetal Unibody */}
          <rect
            x={bodyX}
            y={bodyY}
            width={bodyW}
            height={bodyH}
            rx="38"
            fill={spec.bodyFill}
            stroke={spec.frameColor}
            strokeWidth="11"
          />
          <rect
            x={bodyX}
            y={bodyY}
            width={bodyW}
            height={bodyH}
            rx="38"
            fill="none"
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Sculpted Sweeping Double-Flow Boomerang Channels */}
          <path
            d={`M ${bodyX + 54} ${bodyY + 14} Q ${midX} ${cy - 44} ${bodyX + bodyW - 54} ${bodyY + 14}`}
            stroke={spec.frameColor}
            strokeWidth="10"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={`M ${bodyX + 54} ${bodyY + bodyH - 14} Q ${midX} ${cy + 44} ${bodyX + bodyW - 54} ${bodyY + bodyH - 14}`}
            stroke={spec.frameColor}
            strokeWidth="10"
            fill="none"
            strokeLinecap="round"
          />
          {/* Iconic RTX 50 FE Glowing White Corner V-Chevron LEDs */}
          <path
            d={`M ${bodyX + 34} ${bodyY + 34} L ${bodyX + 58} ${bodyY + 18}`}
            stroke={COLORS.white}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d={`M ${bodyX + bodyW - 34} ${bodyY + 34} L ${bodyX + bodyW - 58} ${bodyY + 18}`}
            stroke={COLORS.white}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d={`M ${bodyX + 34} ${bodyY + bodyH - 34} L ${bodyX + 58} ${bodyY + bodyH - 18}`}
            stroke={COLORS.white}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d={`M ${bodyX + bodyW - 34} ${bodyY + bodyH - 34} L ${bodyX + bodyW - 58} ${bodyY + bodyH - 18}`}
            stroke={COLORS.white}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Twin Massive Recessed Flow-Through Fans */}
          <AxialFan
            cx={f1}
            cy={cy}
            r={spec.isFlagshipThick ? 68 : 62}
            spinDeg={fanSpin}
            ringColor={spec.frameColor}
            ringWidth={6}
            hubColor={spec.hubColor}
            bladeCount={7}
          />
          <AxialFan
            cx={f2}
            cy={cy}
            r={spec.isFlagshipThick ? 68 : 62}
            spinDeg={-fanSpin}
            ringColor={spec.frameColor}
            ringWidth={6}
            hubColor={spec.hubColor}
            bladeCount={7}
          />
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={midX}
              y={cy}
              bg="#14161b"
              textColor={COLORS.white}
              borderColor={COLORS.white}
              fontSize={22}
            />
          )}
        </g>
      );
    }

    /* 10. AMD R9 290X / RX VEGA 56-64 / RADEON VII (Angular Slashes or Glowing Red R Cube) */
    case "amd-r9-vega": {
      const isTriple = spec.fanCount === 3;
      const fanXs = isTriple
        ? [bodyX + 94, bodyX + bodyW / 2, bodyX + bodyW - 94]
        : [bodyX + bodyW - 86];
      return (
        <g>
          {/* Glowing Red RADEON Top LED Strip */}
          <rect
            x={bodyX + 32}
            y={bodyY - 10}
            width={160}
            height="16"
            rx="4"
            fill={spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="4.5"
          />
          {/* Sharp Industrial Monolith Body */}
          <rect
            x={bodyX}
            y={bodyY + 2}
            width={bodyW}
            height={bodyH - 2}
            rx="8"
            fill={spec.bodyFill}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* R9 Red Jagged Racing Slashes (when not Vega) */}
          {!spec.hasRedCube && (
            <g>
              <path
                d={`M ${bodyX + 26} ${bodyY + 34} L ${bodyX + 110} ${bodyY + 34} L ${bodyX + 140} ${bodyY + 66} L ${bodyX + 245} ${bodyY + 66}`}
                stroke={spec.accentColor}
                strokeWidth="9"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={`M ${bodyX + 26} ${bodyY + bodyH - 36} L ${bodyX + 130} ${bodyY + bodyH - 36} L ${bodyX + 162} ${bodyY + bodyH - 64} L ${bodyX + 250} ${bodyY + bodyH - 64}`}
                stroke={spec.accentColor}
                strokeWidth="9"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}
          {/* Iconic Vega / Radeon VII Glowing Red Corner "R" Cube */}
          {spec.hasRedCube && (
            <g transform={`translate(${bodyX + bodyW - 44}, ${bodyY + 12})`}>
              <rect
                x="0"
                y="0"
                width="32"
                height="32"
                rx="5"
                fill={spec.accentColor}
                stroke={COLORS.ink}
                strokeWidth="4"
              />
              <text
                x="16"
                y="24"
                textAnchor="middle"
                fill={COLORS.white}
                fontFamily={FONTS.sketch}
                fontSize="22"
                fontWeight="bold"
              >
                R
              </text>
            </g>
          )}
          {/* Fans: Triple Axial (Radeon VII) OR Right-Side Blower (Vega / R9) */}
          {isTriple ? (
            fanXs.map((fx, i) => (
              <AxialFan
                key={i}
                cx={fx}
                cy={cy + 8}
                r={52}
                spinDeg={fanSpin * (i % 2 === 0 ? 1 : -1)}
                ringColor={spec.fanRingColor}
                hubColor={spec.hubColor}
                hubText="R"
                bladeCount={7}
              />
            ))
          ) : (
            <BlowerFan
              cx={fanXs[0]}
              cy={cy + 2}
              r={58}
              spinDeg={fanSpin * 1.3}
              ringColor={spec.fanRingColor}
              hubColor={spec.hubColor}
            />
          )}
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={isTriple ? bodyX + bodyW / 2 : bodyX + 148}
              y={isTriple ? bodyY + 10 : cy + 2}
              bg="#14161b"
              textColor={COLORS.white}
              borderColor={spec.accentColor}
              fontSize={21}
            />
          )}
        </g>
      );
    }

    /* 11. AMD RX 5700 / 5700 XT RDNA 1 RIBBED "DENTED" BLOWER (2019) */
    case "amd-rdna1-dent": {
      const fanCx = bodyX + bodyW - 88;
      return (
        <g>
          {/* Red Accent Line on Top */}
          <rect
            x={bodyX + 26}
            y={bodyY - 10}
            width={bodyW - 60}
            height="14"
            rx="4"
            fill={spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="4.5"
          />
          {/* Main Ribbed Dark Gunmetal Body */}
          <rect
            x={bodyX}
            y={bodyY + 2}
            width={bodyW}
            height={bodyH - 2}
            rx="10"
            fill={spec.bodyFill}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Horizontal Pinstripe Ribs */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const ry = bodyY + 24 + i * 24;
            return (
              <line
                key={i}
                x1={bodyX + 14}
                y1={ry}
                x2={bodyX + bodyW - 156}
                y2={ry}
                stroke={spec.secondaryFill}
                strokeWidth="5"
                strokeLinecap="round"
              />
            );
          })}
          {/* Famous RX 5700 XT Diagonal "Dent" Crease */}
          {spec.hasDent && (
            <path
              d={`M ${bodyX + 185} ${bodyY + 8} L ${bodyX + 245} ${cy} L ${bodyX + 205} ${bodyY + bodyH - 8} L ${bodyX + 170} ${bodyY + bodyH - 8} L ${bodyX + 206} ${cy} L ${bodyX + 152} ${bodyY + 8} Z`}
              fill="#22252d"
              stroke={COLORS.ink}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          )}
          {/* Crimson Accent Stripe */}
          <line
            x1={bodyX + 16}
            y1={bodyY + 14}
            x2={bodyX + bodyW - 150}
            y2={bodyY + 14}
            stroke={spec.accentColor}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <BlowerFan
            cx={fanCx}
            cy={cy + 2}
            r={58}
            spinDeg={fanSpin * 1.3}
            ringColor={COLORS.ink}
            hubColor={spec.accentColor}
          />
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={bodyX + 112}
              y={cy + 4}
              bg="#14161b"
              textColor={COLORS.white}
              borderColor={spec.accentColor}
              fontSize={21}
            />
          )}
        </g>
      );
    }

    /* 12. AMD RX 6000 RDNA 2 ICONIC SILVER BEZEL + RED PINSTRIPE + RED "R" HUBS (6600-6950 XT) */
    case "amd-rdna2": {
      const isTriple = spec.fanCount === 3;
      const fanXs = isTriple
        ? [bodyX + 94, bodyX + bodyW / 2, bodyX + bodyW - 94]
        : [bodyX + bodyW * 0.25, bodyX + bodyW * 0.75];
      const fanR = isTriple ? 52 : 55;
      return (
        <g>
          {/* Glowing Red RADEON Top LED Accent */}
          <rect
            x={bodyX + bodyW / 2 - 76}
            y={bodyY - 10}
            width="152"
            height="16"
            rx="5"
            fill={spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="4.5"
          />
          {/* Brushed Silver Outer Frame */}
          <rect
            x={bodyX}
            y={bodyY + 2}
            width={bodyW}
            height={bodyH - 2}
            rx="16"
            fill={spec.frameColor}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Matte Black Recessed Interior */}
          <rect
            x={bodyX + 14}
            y={bodyY + 16}
            width={bodyW - 28}
            height={bodyH - 30}
            rx="11"
            fill={spec.bodyFill}
            stroke={spec.accentColor}
            strokeWidth="5"
          />
          {/* Dual or Triple Axial Fans with Red "R" Center Hubs */}
          {fanXs.map((fx, i) => (
            <AxialFan
              key={i}
              cx={fx}
              cy={cy + (isTriple ? 8 : 2)}
              r={fanR}
              spinDeg={fanSpin * (i % 2 === 0 ? 1 : -1)}
              ringColor="#444956"
              ringWidth={5}
              hubColor={spec.accentColor}
              hubText="R"
              bladeCount={9}
            />
          ))}
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={bodyX + bodyW / 2}
              y={isTriple ? bodyY + 10 : cy + 2}
              bg="#14161b"
              textColor={COLORS.white}
              borderColor={spec.accentColor}
              fontSize={20}
            />
          )}
        </g>
      );
    }

    /* 13. AMD RX 7000 RDNA 3 STEALTH MATTE-BLACK + 3 RED /// HASH MARKS (7600-7900 XTX) */
    case "amd-rdna3": {
      const isTriple = spec.fanCount === 3;
      const fanXs = isTriple
        ? [bodyX + 94, bodyX + bodyW / 2, bodyX + bodyW - 94]
        : [bodyX + bodyW * 0.25, bodyX + bodyW * 0.75];
      const fanR = isTriple ? 52 : 55;
      return (
        <g>
          {/* Stealth Matte-Black Angled Monolith */}
          <path
            d={`M ${bodyX + 14} ${bodyY}
                L ${bodyX + bodyW - 14} ${bodyY}
                L ${bodyX + bodyW} ${bodyY + 16}
                L ${bodyX + bodyW} ${bodyY + bodyH - 16}
                L ${bodyX + bodyW - 14} ${bodyY + bodyH}
                L ${bodyX + 14} ${bodyY + bodyH}
                L ${bodyX} ${bodyY + bodyH - 16}
                L ${bodyX} ${bodyY + 16} Z`}
            fill={spec.bodyFill}
            stroke={COLORS.ink}
            strokeWidth="7"
            strokeLinejoin="round"
          />
          {/* Machined Top/Bottom Dark Chamfer Channels */}
          <line
            x1={bodyX + 26}
            y1={bodyY + 14}
            x2={bodyX + bodyW - 80}
            y2={bodyY + 14}
            stroke={spec.frameColor}
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Iconic 3 Parallel Crimson /// Accent Hash Marks on Top-Right */}
          {[0, 1, 2].map((i) => (
            <line
              key={i}
              x1={bodyX + bodyW - 60 + i * 14}
              y1={bodyY + 22}
              x2={bodyX + bodyW - 50 + i * 14}
              y2={bodyY + 6}
              stroke={spec.accentColor}
              strokeWidth="6"
              strokeLinecap="round"
            />
          ))}
          {/* Dual Thin White LED Strips Framing Center Fan (7900 XT/XTX) */}
          {isTriple && (
            <>
              <line
                x1={bodyX + bodyW / 2 - 64}
                y1={bodyY + 34}
                x2={bodyX + bodyW / 2 - 64}
                y2={bodyY + bodyH - 34}
                stroke={COLORS.white}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <line
                x1={bodyX + bodyW / 2 + 64}
                y1={bodyY + 34}
                x2={bodyX + bodyW / 2 + 64}
                y2={bodyY + bodyH - 34}
                stroke={COLORS.white}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </>
          )}
          {fanXs.map((fx, i) => (
            <AxialFan
              key={i}
              cx={fx}
              cy={cy + (isTriple ? 6 : 2)}
              r={fanR}
              spinDeg={fanSpin * (i % 2 === 0 ? 1 : -1)}
              ringColor={spec.fanRingColor}
              ringWidth={5}
              hubColor={spec.hubColor}
              bladeCount={9}
            />
          ))}
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={bodyX + bodyW / 2}
              y={isTriple ? bodyY + 8 : cy + 2}
              bg="#14161b"
              textColor={COLORS.white}
              borderColor={spec.accentColor}
              fontSize={20}
            />
          )}
        </g>
      );
    }

    /* 14. AMD RX 9000 RDNA 4 SCULPTED CYBER-ANGULAR SHROUD (9060-9070 XT) */
    case "amd-rdna4": {
      const isTriple = spec.fanCount === 3;
      const fanXs = isTriple
        ? [bodyX + 94, bodyX + bodyW / 2, bodyX + bodyW - 94]
        : [bodyX + bodyW * 0.25, bodyX + bodyW * 0.75];
      const fanR = isTriple ? 52 : 55;
      return (
        <g>
          {/* Glowing Crimson Top Energy Slash */}
          <path
            d={`M ${bodyX + 46} ${bodyY - 10} L ${bodyX + bodyW - 60} ${bodyY - 10} L ${bodyX + bodyW - 44} ${bodyY + 4} L ${bodyX + 34} ${bodyY + 4} Z`}
            fill={spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Aggressive Cyber-Beveled Matte-Black & Gunmetal Shell */}
          <path
            d={`M ${bodyX + 18} ${bodyY + 2}
                L ${bodyX + bodyW - 22} ${bodyY + 2}
                L ${bodyX + bodyW} ${bodyY + 26}
                L ${bodyX + bodyW} ${bodyY + bodyH - 22}
                L ${bodyX + bodyW - 22} ${bodyY + bodyH}
                L ${bodyX + 16} ${bodyY + bodyH}
                L ${bodyX} ${bodyY + bodyH - 20}
                L ${bodyX} ${bodyY + 22} Z`}
            fill={spec.bodyFill}
            stroke={COLORS.ink}
            strokeWidth="7"
            strokeLinejoin="round"
          />
          {/* Sculpted Gunmetal Armor Plates + Crimson Corner V-Accents */}
          <polygon
            points={`${bodyX + 10},${bodyY + 24} ${bodyX + 54},${bodyY + 8} ${bodyX + 38},${bodyY + bodyH - 8} ${bodyX + 10},${bodyY + bodyH - 24}`}
            fill={spec.secondaryFill}
            stroke={COLORS.ink}
            strokeWidth="4"
          />
          <polygon
            points={`${bodyX + bodyW - 10},${bodyY + 24} ${bodyX + bodyW - 54},${bodyY + 8} ${bodyX + bodyW - 38},${bodyY + bodyH - 8} ${bodyX + bodyW - 10},${bodyY + bodyH - 24}`}
            fill={spec.secondaryFill}
            stroke={COLORS.ink}
            strokeWidth="4"
          />
          <path
            d={`M ${bodyX + 14} ${bodyY + 34} L ${bodyX + 44} ${bodyY + 14}`}
            stroke={spec.accentColor}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d={`M ${bodyX + bodyW - 14} ${bodyY + bodyH - 34} L ${bodyX + bodyW - 44} ${bodyY + bodyH - 14}`}
            stroke={spec.accentColor}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {fanXs.map((fx, i) => (
            <AxialFan
              key={i}
              cx={fx}
              cy={cy + (isTriple ? 8 : 3)}
              r={fanR}
              spinDeg={fanSpin * (i % 2 === 0 ? 1 : -1)}
              ringColor={i === 1 || !isTriple ? spec.accentColor : spec.fanRingColor}
              ringWidth={5.5}
              hubColor={spec.accentColor}
              hubText="R"
              bladeCount={9}
            />
          ))}
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={bodyX + bodyW / 2}
              y={isTriple ? bodyY + 10 : cy + 3}
              bg="#14161b"
              textColor={COLORS.white}
              borderColor={spec.accentColor}
              fontSize={20}
            />
          )}
        </g>
      );
    }

    /* 15. INTEL IRIS Xe DG1 (2020 — White Geometric Shroud + Intel Blue Slash) */
    case "intel-dg1": {
      return (
        <g>
          <path
            d={`M ${bodyX + 10} ${bodyY + 4}
                L ${bodyX + bodyW - 16} ${bodyY + 4}
                L ${bodyX + bodyW} ${bodyY + 26}
                L ${bodyX + bodyW} ${bodyY + bodyH - 10}
                L ${bodyX + 10} ${bodyY + bodyH - 10} Z`}
            fill={spec.bodyFill}
            stroke={COLORS.ink}
            strokeWidth="7"
            strokeLinejoin="round"
          />
          {/* Intel Cyan-Blue Diagonal Stripes */}
          <polygon
            points={`${bodyX + bodyW - 120},${bodyY + 8} ${bodyX + bodyW - 60},${bodyY + 8} ${bodyX + bodyW - 92},${bodyY + bodyH - 14} ${bodyX + bodyW - 152},${bodyY + bodyH - 14}`}
            fill={spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="4"
          />
          <AxialFan
            cx={bodyX + 124}
            cy={cy}
            r={56}
            spinDeg={fanSpin}
            ringColor={spec.accentColor}
            ringWidth={6}
            hubColor={spec.accentColor}
            hubText="Xe"
            bladeCount={7}
          />
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={bodyX + bodyW - 86}
              y={cy}
              bg="#14161b"
              textColor="#80d4ff"
              borderColor={spec.accentColor}
              fontSize={21}
            />
          )}
        </g>
      );
    }

    /* 16. INTEL ARC ALCHEMIST A-SERIES LIMITED EDITION (A580 / A750 / A770) */
    case "intel-arc-a": {
      const f1 = bodyX + bodyW * 0.25;
      const f2 = bodyX + bodyW * 0.75;
      return (
        <g>
          {/* Minimalist Soft-Touch Rounded Dark Charcoal Slab */}
          <rect
            x={bodyX}
            y={bodyY}
            width={bodyW}
            height={bodyH}
            rx="24"
            fill={spec.bodyFill}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Signature Continuous Glowing Cyan-to-Violet (A770) or Silver Chrome (A750) Outer Rim */}
          <rect
            x={bodyX + 11}
            y={bodyY + 11}
            width={bodyW - 22}
            height={bodyH - 22}
            rx="16"
            fill="none"
            stroke={spec.frameColor}
            strokeWidth={spec.hasRgbRing ? "7" : "5"}
          />
          {spec.hasRgbRing && (
            <path
              d={`M ${bodyX + bodyW * 0.5} ${bodyY + 11} L ${bodyX + bodyW - 26} ${bodyY + 11} Q ${bodyX + bodyW - 11} ${bodyY + 11} ${bodyX + bodyW - 11} ${bodyY + 26} L ${bodyX + bodyW - 11} ${bodyY + bodyH - 26} Q ${bodyX + bodyW - 11} ${bodyY + bodyH - 11} ${bodyX + bodyW - 26} ${bodyY + bodyH - 11} L ${bodyX + bodyW * 0.5} ${bodyY + bodyH - 11}`}
              fill="none"
              stroke="#7c5cff"
              strokeWidth="7"
              strokeLinecap="round"
            />
          )}
          {/* Flush Minimalist Twin Axial Fans */}
          <AxialFan
            cx={f1}
            cy={cy}
            r={55}
            spinDeg={fanSpin}
            ringColor={spec.fanRingColor}
            ringWidth={5}
            hubColor={spec.hubColor}
            bladeCount={9}
          />
          <AxialFan
            cx={f2}
            cy={cy}
            r={55}
            spinDeg={fanSpin}
            ringColor={spec.fanRingColor}
            ringWidth={5}
            hubColor={spec.hubColor}
            bladeCount={9}
          />
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={bodyX + bodyW / 2}
              y={cy}
              bg="#14161b"
              textColor={COLORS.white}
              borderColor={spec.accentColor}
              fontSize={20}
            />
          )}
        </g>
      );
    }

    /* 17. INTEL ARC BATTLEMAGE B-SERIES & CELESTIAL C-SERIES LE (B570 / B580 / B770 / C-series) */
    case "intel-arc-b": {
      const isTriple = spec.fanCount === 3;
      const fanXs = isTriple
        ? [bodyX + 92, bodyX + bodyW / 2, bodyX + bodyW - 92]
        : [bodyX + bodyW * 0.25, bodyX + bodyW * 0.75];
      const fanR = isTriple ? 52 : 55;
      return (
        <g>
          {/* Ice-Blue Glowing INTEL ARC Top Edge Strip */}
          <rect
            x={bodyX + 36}
            y={bodyY - 10}
            width={160}
            height="15"
            rx="5"
            fill={spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="4.5"
          />
          {/* Crisp Sharp-Edged Stealth Matte-Black Battlemage Monolith */}
          <rect
            x={bodyX}
            y={bodyY + 2}
            width={bodyW}
            height={bodyH - 2}
            rx="12"
            fill={spec.bodyFill}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {/* Subtle Gunmetal Diagonal Corner Accent & Air-Flow Seam */}
          <polygon
            points={`${bodyX + bodyW - 76},${bodyY + 6} ${bodyX + bodyW - 6},${bodyY + 6} ${bodyX + bodyW - 6},${bodyY + 56}`}
            fill={spec.secondaryFill}
            stroke={COLORS.ink}
            strokeWidth="3.5"
          />
          <line
            x1={bodyX + 18}
            y1={bodyY + bodyH - 12}
            x2={bodyX + bodyW - 18}
            y2={bodyY + bodyH - 12}
            stroke={spec.hasRgbRing ? "#7c5cff" : spec.accentColor}
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Crisp Recessed Axial Fans with Signature Thin Metallic Silver Rings */}
          {fanXs.map((fx, i) => (
            <AxialFan
              key={i}
              cx={fx}
              cy={cy + (isTriple ? 8 : 2)}
              r={fanR}
              spinDeg={fanSpin * (i % 2 === 0 ? 1 : -1)}
              ringColor={spec.fanRingColor}
              ringWidth={5.5}
              hubColor={spec.hubColor}
              bladeCount={9}
            />
          ))}
          {showBadge && (
            <ShroudBadge
              text={spec.badge}
              x={bodyX + bodyW / 2}
              y={isTriple ? bodyY + 10 : cy + 2}
              bg="#14161b"
              textColor={COLORS.white}
              borderColor={spec.accentColor}
              fontSize={20}
            />
          )}
        </g>
      );
    }

    /* 18. FALLBACK GENERIC DUAL-FAN & TRIPLE-FAN */
    case "generic-dual": {
      return (
        <g>
          <rect
            x={bodyX + 14}
            y={bodyY - 12}
            width={bodyW - 28}
            height="22"
            rx="6"
            fill={spec.accentColor}
            stroke={COLORS.ink}
            strokeWidth="5.5"
          />
          <rect
            x={bodyX}
            y={bodyY + 4}
            width={bodyW}
            height={bodyH - 4}
            rx="14"
            fill={spec.bodyFill}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          <path
            d={`M ${bodyX + 128} ${bodyY + 14} L ${bodyX + bodyW - 128} ${bodyY + bodyH - 10} M ${bodyX + bodyW - 128} ${bodyY + 14} L ${bodyX + 128} ${bodyY + bodyH - 10}`}
            stroke="#424752"
            strokeWidth="28"
            strokeLinecap="round"
          />
          {[bodyX + 94, bodyX + bodyW - 94].map((fx, i) => (
            <AxialFan
              key={i}
              cx={fx}
              cy={cy + 3}
              r={60}
              spinDeg={fanSpin}
              ringColor={COLORS.ink}
              hubColor={spec.hubColor}
              bladeCount={6}
            />
          ))}
        </g>
      );
    }

    case "generic-triple":
    default: {
      return (
        <g>
          <rect
            x={bodyX}
            y={bodyY}
            width={bodyW}
            height={bodyH}
            rx="12"
            fill={spec.bodyFill}
            stroke={COLORS.ink}
            strokeWidth="7"
          />
          {[bodyX + 90, bodyX + bodyW / 2, bodyX + bodyW - 90].map((fx, idx) => (
            <AxialFan
              key={idx}
              cx={fx}
              cy={cy}
              r={58}
              spinDeg={fanSpin * (idx % 2 === 0 ? 1 : -1)}
              ringColor={idx === 1 ? spec.accentColor : COLORS.ink}
              ringWidth={idx === 1 ? 8 : 6}
              hubColor={idx === 1 ? "#35373e" : "#eef0f4"}
              bladeCount={5}
            />
          ))}
        </g>
      );
    }
  }
};

/* -------------------------------------------------------------------------- */
/* CartoonGPU Component                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Hand-drawn 2D vector GPU with series-accurate designs across NVIDIA, AMD/ATI,
 * and Intel from retro exposed-PCB AGP era (GeForce 256 / ATI 9800 / Intel i740)
 * up to latest generations (RTX 5090 / RTX 4060 / RX 9070 XT / Intel Arc B580).
 *
 * Pass `model` (e.g. `"rtx 4060"`, `"GTX 1080 Ti"`, `"RX 7900 XTX"`, `"Arc B580"`)
 * to trigger the authentic era & series silhouette automatically.
 */
export const CartoonGPU: React.FC<{
  /** Trigger exact series design, e.g. "RTX 4060", "GTX 1080 Ti", "RX 9070 XT", "Arc B580", "GeForce 256" */
  model?: string;
  /** Fallback layout when `model` is omitted or not a known GPU series */
  kind?: "gpu-triple" | "gpu-dual";
  /** Accent color used for fallback generic designs */
  accentColor?: string;
  /** Show the etched series badge plaque on the GPU shroud (default true when model matches) */
  showBadge?: boolean;
  /** Render expressive cartoon eyes & smile in the center */
  eyes?: boolean;
  /** Render animated cartoon stick legs */
  runningLegs?: boolean;
  scale?: number;
}> = ({
  model,
  kind = "gpu-triple",
  accentColor = COLORS.accentOrange,
  showBadge = true,
  eyes = false,
  runningLegs = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const stride = Math.sin(t * 21) * 18;
  const fanSpin = (t * 360) % 360;

  const spec = resolveGpuSpec(model, kind, accentColor);
  const width = spec.width;
  const height = spec.height;
  const extraBottom = runningLegs ? 112 : 22;
  const isAgp = spec.connector === "agp";
  const pcieW = Math.min(180, Math.round(width * 0.34));

  return (
    <svg
      width={width * scale}
      height={(height + extraBottom) * scale}
      viewBox={`0 0 ${width} ${height + extraBottom}`}
      style={{ filter: "url(#sketch-wobble)", overflow: "visible" }}
    >
      {/* Gold PCIe or Retro AGP edge connector */}
      {isAgp ? (
        <g>
          <rect
            x="84"
            y={height - 16}
            width="64"
            height="16"
            rx="2"
            fill="#d9a441"
            stroke={COLORS.ink}
            strokeWidth="4.5"
          />
          <rect
            x="158"
            y={height - 16}
            width="74"
            height="16"
            rx="2"
            fill="#d9a441"
            stroke={COLORS.ink}
            strokeWidth="4.5"
          />
        </g>
      ) : (
        <g>
          <rect
            x="68"
            y={height - 16}
            width="28"
            height="16"
            rx="2"
            fill={COLORS.highlightYellow}
            stroke={COLORS.ink}
            strokeWidth="4.5"
          />
          <rect
            x="104"
            y={height - 16}
            width={pcieW}
            height="16"
            rx="3"
            fill={COLORS.highlightYellow}
            stroke={COLORS.ink}
            strokeWidth="4.5"
          />
        </g>
      )}

      {/* Steel Left I/O Mounting Bracket + Top Retention Tab */}
      <path
        d={`M 2 10 L 26 10 L 26 ${height - 6} L 10 ${height - 6} L 10 22 L 2 22 Z`}
        fill={COLORS.metalMid}
        stroke={COLORS.ink}
        strokeWidth="5.5"
        strokeLinejoin="round"
      />

      {/* Era- & Series-Accurate Shroud Body */}
      {renderSilhouetteBody(spec, fanSpin, showBadge && !eyes)}

      {/* Optional Cartoon Eyes & Smile */}
      {eyes && (
        <g transform={`translate(${width / 2 + 8}, ${height / 2 + 2})`}>
          <circle cx="-36" cy="-12" r="20" fill="#fff" stroke={COLORS.ink} strokeWidth="5" />
          <circle cx="-32" cy="-12" r="8" fill={COLORS.ink} />
          <circle cx="36" cy="-12" r="20" fill="#fff" stroke={COLORS.ink} strokeWidth="5" />
          <circle cx="40" cy="-12" r="8" fill={COLORS.ink} />
          <path
            d="M -22 26 Q 0 42 22 26"
            stroke={COLORS.ink}
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Optional Running Cartoon Stick Legs */}
      {runningLegs && (
        <g
          stroke={COLORS.ink}
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        >
          <path
            d={`M ${width * 0.34} ${height - 10} L ${width * 0.34 + stride} ${height + 46} L ${width * 0.34 + stride - 16} ${height + 90}`}
          />
          <path
            d={`M ${width * 0.68} ${height - 10} L ${width * 0.68 - stride} ${height + 46} L ${width * 0.68 - stride + 18} ${height + 90}`}
          />
        </g>
      )}
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/* CartoonChip Component                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Hand-drawn processor / CPU / SoC component with era- & brand-accurate designs
 * across Intel (4004 -> Core Ultra 285K), AMD (K6 -> AM5 Ryzen 9800X3D & Threadripper),
 * Apple Silicon (A18 Pro, M1-M4 Ultra), Qualcomm Snapdragon, MediaTek Dimensity,
 * Samsung Exynos, Google Tensor, Huawei Kirin, NVIDIA Grace/Tegra, ARM, RISC-V,
 * MOS 6502, Zilog Z80, Motorola 68000, PowerPC.
 *
 * Pass `model` (or a CPU name in `label`) to trigger the real physical package design;
 * conceptual labels like `"AI"` gracefully render the classic colorful cartoon chip.
 */
export const CartoonChip: React.FC<{
  label?: string;
  /** Explicit CPU model trigger (e.g. "Ryzen 7 9800X3D", "Core i9-14900K", "Apple M4 Max", "Intel 4004", "Snapdragon 8 Elite") */
  model?: string;
  fillColor?: string;
  textColor?: string;
  smiling?: boolean;
  radiating?: boolean;
  size?: number;
}> = ({
  label = "CHIP",
  model,
  fillColor = COLORS.aiPurple,
  textColor = COLORS.white,
  smiling = false,
  radiating = false,
  size = 260,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = 1 + Math.sin((frame / fps) * 12) * 0.04;

  const spec = resolveCpuSpec(model ?? label, fillColor, textColor);

  // Series-accurate CPU package renderer
  if (spec.silhouette !== "generic-chip") {
    const scale = size / 260;
    const pad = radiating ? 48 : 12;
    const vbW = spec.width + pad * 2;
    const vbH = spec.height + pad * 2;
    const cx = spec.width / 2;
    const cy = spec.height / 2;
    const rayR = Math.max(spec.width, spec.height) / 2 + 12;

    return (
      <svg
        width={vbW * scale}
        height={vbH * scale}
        viewBox={`${-pad} ${-pad} ${vbW} ${vbH}`}
        style={{
          filter: "url(#sketch-wobble)",
          transform: radiating ? `scale(${pulse})` : undefined,
          overflow: "visible",
        }}
      >
        {radiating &&
          [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1={cx}
              y1={cy - rayR - 20}
              x2={cx}
              y2={cy - rayR}
              stroke={spec.accentColor}
              strokeWidth="6"
              strokeLinecap="round"
              transform={`rotate(${deg} ${cx} ${cy})`}
            />
          ))}

        {renderCpuBody(spec, smiling)}

        {smiling && (
          <g transform={`translate(${cx}, ${cy + 34})`}>
            <circle cx="-30" cy="-6" r="11" fill="#fff" stroke={COLORS.ink} strokeWidth="4" />
            <circle cx="-28" cy="-6" r="4.5" fill={COLORS.ink} />
            <circle cx="30" cy="-6" r="11" fill="#fff" stroke={COLORS.ink} strokeWidth="4" />
            <circle cx="32" cy="-6" r="4.5" fill={COLORS.ink} />
            <path
              d="M -18 18 Q 0 32 18 18"
              stroke={COLORS.ink}
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>
    );
  }

  // Classic colorful conceptual chip fallback ("AI", "CLOUD", etc.)
  const pins = [45, 85, 125, 165, 205];

  return (
    <svg
      width={size + 110}
      height={size + 110}
      viewBox="-55 -55 370 370"
      style={{
        filter: "url(#sketch-wobble)",
        transform: radiating ? `scale(${pulse})` : undefined,
        overflow: "visible",
      }}
    >
      {radiating &&
        [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <line
            key={deg}
            x1="130"
            y1="-45"
            x2="130"
            y2="-24"
            stroke={fillColor}
            strokeWidth="6"
            strokeLinecap="round"
            transform={`rotate(${deg} 130 130)`}
          />
        ))}

      {/* Pins on all 4 sides */}
      {pins.map((p) => (
        <React.Fragment key={p}>
          <line x1={p} y1="-22" x2={p} y2="12" stroke={COLORS.ink} strokeWidth="7" strokeLinecap="round" />
          <line x1={p} y1="248" x2={p} y2="282" stroke={COLORS.ink} strokeWidth="7" strokeLinecap="round" />
          <line x1="-22" y1={p} x2="12" y2={p} stroke={COLORS.ink} strokeWidth="7" strokeLinecap="round" />
          <line x1="248" y1={p} x2="282" y2={p} stroke={COLORS.ink} strokeWidth="7" strokeLinecap="round" />
        </React.Fragment>
      ))}

      {/* Main square body */}
      <rect
        x="12"
        y="12"
        width="236"
        height="236"
        rx="20"
        fill={fillColor}
        stroke={COLORS.ink}
        strokeWidth="8"
      />

      <text
        x="130"
        y={smiling ? "128" : "152"}
        textAnchor="middle"
        fill={textColor}
        fontFamily={FONTS.sketch}
        fontSize={label.length > 5 ? "56" : "86"}
      >
        {label}
      </text>

      {smiling && (
        <g>
          <circle cx="94" cy="168" r="11" fill="#fff" stroke={COLORS.ink} strokeWidth="4" />
          <circle cx="96" cy="168" r="4.5" fill={COLORS.ink} />
          <circle cx="166" cy="168" r="11" fill="#fff" stroke={COLORS.ink} strokeWidth="4" />
          <circle cx="168" cy="168" r="4.5" fill={COLORS.ink} />
          <path
            d="M 112 198 Q 130 214 148 198"
            stroke={COLORS.ink}
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
};
