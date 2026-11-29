import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS, isLandscapeCanvas, LAYOUT } from "../theme";

export const ShelfLine: React.FC<{
  y?: number;
  color?: string;
}> = ({ y, color = COLORS.ink }) => {
  const { width, height } = useVideoConfig();
  const landscape = isLandscapeCanvas(width, height);
  const resolvedY = y ?? (landscape ? LAYOUT.landscapeShelfY : LAYOUT.shelfY);

  return (
    <svg
      width={width}
      height="24"
      viewBox={`0 0 ${width} 24`}
      style={{
        position: "absolute",
        top: resolvedY,
        left: 0,
        filter: "url(#sketch-wobble)",
      }}
    >
      <line
        x1="0"
        y1="12"
        x2={width}
        y2="12"
        stroke={color}
        strokeWidth="9"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const SketchBanner: React.FC<{
  text: string;
  bgColor?: string;
  textColor?: string;
  top?: number;
  fontSize?: number;
}> = ({
  text,
  bgColor = COLORS.bannerGreen,
  textColor = COLORS.ink,
  top,
  fontSize = 52,
}) => {
  const { width, height } = useVideoConfig();
  const landscape = isLandscapeCanvas(width, height);
  const resolvedTop = top ?? (landscape ? 48 : 480);

  return (
    <div
      style={{
        position: "absolute",
        top: resolvedTop,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          backgroundColor: bgColor,
          color: textColor,
          border: `6px solid ${COLORS.ink}`,
          borderRadius: 8,
          padding: "10px 30px",
          fontFamily: FONTS.sketch,
          fontSize,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          filter: "url(#sketch-wobble)",
          boxShadow: "4px 5px 0px rgba(22,22,26,0.14)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const SketchStamp: React.FC<{
  text: string;
  startFrame: number;
  bgColor?: string;
  textColor?: string;
  rotateDeg?: number;
  fontSize?: number;
}> = ({
  text,
  startFrame,
  bgColor = COLORS.alertRed,
  textColor = COLORS.white,
  rotateDeg = -7,
  fontSize = 86,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const local = frame - startFrame;
  const slam = spring({
    frame: local,
    fps,
    config: { damping: 12, stiffness: 280, mass: 0.7 },
    from: 2.1,
    to: 1,
  });
  const opacity = interpolate(local, [0, 4], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "inline-block",
        backgroundColor: bgColor,
        color: textColor,
        border: `7px solid ${COLORS.ink}`,
        borderRadius: 10,
        padding: "12px 44px",
        fontFamily: FONTS.sketch,
        fontSize,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        transform: `rotate(${rotateDeg}deg) scale(${slam})`,
        opacity,
        filter: "url(#sketch-wobble)",
        boxShadow: "8px 10px 0px rgba(22,22,26,0.22)",
      }}
    >
      {text}
    </div>
  );
};

export const PriceTag: React.FC<{
  text: string;
  bgColor?: string;
  rotateDeg?: number;
  startFrame?: number;
}> = ({
  text,
  bgColor = COLORS.highlightYellow,
  rotateDeg = -6,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const scale = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.7 },
    from: 0.2,
    to: 1,
  });

  return (
    <svg
      width="250"
      height="112"
      viewBox="0 0 250 112"
      style={{
        transform: `rotate(${rotateDeg}deg) scale(${scale})`,
        filter: "url(#sketch-wobble)",
        overflow: "visible",
      }}
    >
      <path
        d="M 46 12 L 236 12 L 236 100 L 46 100 L 12 56 Z"
        fill={bgColor}
        stroke={COLORS.ink}
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <circle
        cx="46"
        cy="56"
        r="9"
        fill={COLORS.paper}
        stroke={COLORS.ink}
        strokeWidth="5"
      />
      <text
        x="146"
        y="71"
        textAnchor="middle"
        fill={COLORS.ink}
        fontFamily={FONTS.sketch}
        fontSize="54"
      >
        {text}
      </text>
    </svg>
  );
};

export const SketchBar: React.FC<{
  label: string;
  widthPx: number;
  color: string;
  startFrame: number;
  height?: number;
}> = ({ label, widthPx, color, startFrame, height = 56 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress =
    frame < startFrame
      ? 0
      : spring({
          frame: frame - startFrame,
          fps,
          config: { damping: 18, stiffness: 130 },
        });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div
        style={{
          fontFamily: FONTS.sketch,
          fontSize: 44,
          color: COLORS.ink,
          letterSpacing: "0.03em",
        }}
      >
        {label}
      </div>
      <div
        style={{
          width: Math.max(12, widthPx * progress),
          height,
          backgroundColor: color,
          border: `6px solid ${COLORS.ink}`,
          borderRadius: 10,
          filter: "url(#sketch-wobble)",
        }}
      />
    </div>
  );
};
