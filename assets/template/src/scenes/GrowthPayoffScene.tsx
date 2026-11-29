import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CartoonChip, CartoonGPU } from "../components/SketchCharacters";
import { ShelfLine } from "../components/SketchPrimitives";
import { SceneWrapper } from "../components/SceneWrapper";
import { COLORS, FONTS, isLandscapeCanvas } from "../theme";
import { GrowthPayoffSceneData } from "../types";

/**
 * Dramatic vertical bar surge + gold coin stack + live animated percentage
 * counter pushing the product card skyward (mirrors TEK101 shot #31: +400%).
 */
export const GrowthPayoffScene: React.FC<{ scene: GrowthPayoffSceneData }> = ({
  scene,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const landscape = isLandscapeCanvas(width, height);
  const surgeFrame = Math.round(scene.surgeAtSec * fps);

  const surgeProgress =
    frame < surgeFrame
      ? 0
      : spring({
          frame: frame - surgeFrame,
          fps,
          config: { damping: 14, stiffness: 90, mass: 0.9 },
        });

  const barHeight = interpolate(
    surgeProgress,
    [0, 1],
    landscape ? [110, 420] : [130, 620]
  );
  const displayPct = Math.round(scene.surgePercent * surgeProgress);

  const coinsScale = spring({
    frame: Math.max(0, frame - Math.round(0.6 * fps)),
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  return (
    <SceneWrapper transitionIn={scene.transitionIn}>
      {/* Big section heading (e.g. "AI") */}
      <div
        style={{
          position: "absolute",
          top: landscape ? 62 : 520,
          left: landscape ? 180 : 110,
          fontFamily: FONTS.sketch,
          fontSize: landscape ? 108 : 112,
          color: COLORS.ink,
        }}
      >
        {scene.heading}
      </div>

      {/* Gold coin stack + yellow callout badge */}
      <div
        style={{
          position: "absolute",
          bottom: landscape ? 295 : 535,
          left: landscape ? 190 : 85,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          transform: `scale(${coinsScale})`,
        }}
      >
        <div
          style={{
            backgroundColor: COLORS.highlightYellow,
            border: `5px solid ${COLORS.ink}`,
            borderRadius: 8,
            padding: "4px 18px",
            fontFamily: FONTS.sketch,
            fontSize: 44,
            color: COLORS.ink,
            filter: "url(#sketch-wobble)",
          }}
        >
          {scene.coinLabel}
        </div>
        <svg
          width="310"
          height="130"
          viewBox="0 0 310 130"
          style={{ filter: "url(#sketch-wobble)" }}
        >
          {[68, 155, 242].map((cx) => (
            <g key={cx}>
              <circle
                cx={cx}
                cy="66"
                r="52"
                fill={COLORS.gold}
                stroke={COLORS.ink}
                strokeWidth="7"
              />
              <text
                x={cx}
                y="84"
                textAnchor="middle"
                fill={COLORS.chartGreen}
                fontFamily={FONTS.sketch}
                fontSize="58"
                fontWeight="bold"
              >
                $
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Left baseline bar (IPO) */}
      <div
        style={{
          position: "absolute",
          bottom: landscape ? 197 : 470,
          left: landscape ? 840 : 445,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: landscape ? 190 : 155,
            height: landscape ? 110 : 130,
            backgroundColor: "#a9aaa4",
            border: `7px solid ${COLORS.ink}`,
            borderBottom: "none",
            borderRadius: "10px 10px 0 0",
            filter: "url(#sketch-wobble)",
          }}
        />
        <div
          style={{
            marginTop: 18,
            fontFamily: FONTS.sketch,
            fontSize: 44,
            color: COLORS.ink,
          }}
        >
          {scene.leftBarLabel}
        </div>
      </div>

      {/* Right surging green bar (DAY 1) + riding GPU */}
      <div
        style={{
          position: "absolute",
          bottom: landscape ? 197 : 470,
          left: landscape ? 1210 : 660,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div style={{ marginBottom: 8 }}>
          {scene.cardKind === "chip" ? (
            <CartoonChip
              label={scene.cardModel ?? "CPU"}
              model={scene.cardModel}
              fillColor={scene.cardAccent}
              size={landscape ? 180 : 195}
            />
          ) : (
            <CartoonGPU
              model={scene.cardModel}
              kind={scene.cardKind ?? "gpu-triple"}
              accentColor={scene.cardAccent}
              scale={landscape ? 0.8 : 0.78}
            />
          )}
        </div>
        <div
          style={{
            width: landscape ? 210 : 175,
            height: barHeight,
            backgroundColor: COLORS.chartGreen,
            border: `7px solid ${COLORS.ink}`,
            borderBottom: "none",
            borderRadius: "10px 10px 0 0",
            filter: "url(#sketch-wobble)",
          }}
        />
        <div
          style={{
            marginTop: 18,
            fontFamily: FONTS.sketch,
            fontSize: 44,
            color: COLORS.ink,
          }}
        >
          {scene.rightBarLabel}
        </div>
      </div>

      {/* Floating +400% counter pill */}
      {frame >= surgeFrame + 6 && (
        <div
          style={{
            position: "absolute",
            top: landscape ? 405 : 980,
            left: landscape ? 720 : 420,
            backgroundColor: COLORS.pillBg,
            borderRadius: 14,
            padding: "8px 26px",
            boxShadow: `0 6px 18px ${COLORS.pillShadow}`,
            fontFamily: FONTS.sketch,
            fontSize: landscape ? 82 : 78,
            color: COLORS.chartGreen,
            zIndex: 8,
          }}
        >
          +{displayPct}%
        </div>
      )}

      <ShelfLine y={landscape ? 805 : 1372} color={COLORS.ink} />
    </SceneWrapper>
  );
};
