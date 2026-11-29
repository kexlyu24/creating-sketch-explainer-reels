import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CartoonChip, CartoonGPU } from "../components/SketchCharacters";
import { ShelfLine, SketchBanner } from "../components/SketchPrimitives";
import { SceneWrapper } from "../components/SceneWrapper";
import { COLORS, FONTS, isLandscapeCanvas } from "../theme";
import { OutroCtaSceneData } from "../types";

/**
 * Clean graphic outro card (no stickman): headline banner, product card,
 * bold CTA pill, and popping red heart icon on cream graph paper.
 */
export const OutroCtaScene: React.FC<{ scene: OutroCtaSceneData }> = ({
  scene,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const landscape = isLandscapeCanvas(width, height);
  const heartFrame = Math.round((scene.showHeartAtSec ?? 1.0) * fps);

  const cardPop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  const badgePop =
    frame < heartFrame
      ? 0
      : spring({
          frame: frame - heartFrame,
          fps,
          config: { damping: 11, stiffness: 220 },
        });

  return (
    <SceneWrapper transitionIn={scene.transitionIn}>
      <SketchBanner
        text={scene.headline}
        bgColor={COLORS.bannerGreen}
        top={landscape ? 52 : 520}
        fontSize={52}
      />

      {/* Centered product card + popping heart */}
      <div
        style={{
          position: "absolute",
          top: landscape ? 240 : 720,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: landscape ? 36 : 44,
          transform: `scale(${cardPop})`,
        }}
      >
        <div style={{ position: "relative" }}>
          {scene.cardKind === "chip" ? (
            <CartoonChip
              label={scene.cardModel ?? "CPU"}
              model={scene.cardModel}
              fillColor={scene.cardAccent}
              size={landscape ? 250 : 280}
            />
          ) : (
            <CartoonGPU
              model={scene.cardModel}
              kind={scene.cardKind ?? "gpu-triple"}
              accentColor={scene.cardAccent}
              scale={landscape ? 1.2 : 1.28}
            />
          )}
          {frame >= heartFrame && (
            <svg
              width={landscape ? 116 : 126}
              height={landscape ? 108 : 118}
              viewBox="0 0 140 130"
              style={{
                position: "absolute",
                right: landscape ? -48 : -52,
                top: landscape ? -46 : -54,
                transform: `scale(${badgePop}) rotate(10deg)`,
                filter: "url(#sketch-wobble)",
              }}
            >
              <path
                d="M 70 112 C 30 82 14 58 14 38 C 14 20 28 10 44 10 C 56 10 65 18 70 28 C 75 18 84 10 96 10 C 112 10 126 20 126 38 C 126 58 110 82 70 112 Z"
                fill={COLORS.alertRed}
                stroke={COLORS.ink}
                strokeWidth="7"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>

        {/* Bold CTA pill */}
        <div
          style={{
            backgroundColor: COLORS.highlightYellow,
            border: `7px solid ${COLORS.ink}`,
            borderRadius: 16,
            padding: landscape ? "12px 46px" : "14px 48px",
            fontFamily: FONTS.sketch,
            fontSize: landscape ? 56 : 60,
            color: COLORS.ink,
            letterSpacing: "0.04em",
            transform: `scale(${interpolate(badgePop, [0, 1], [0.78, 1])})`,
            opacity:
              frame < heartFrame
                ? 0
                : Math.min(1, Math.max(0, badgePop * 1.5)),
            filter: "url(#sketch-wobble)",
            boxShadow: "7px 9px 0px rgba(22,22,26,0.18)",
          }}
        >
          {scene.ctaBadge ?? "FOLLOW · LIKE · COMMENT"}
        </div>

        {scene.sublabel && (
          <div
            style={{
              fontFamily: FONTS.sketch,
              fontSize: landscape ? 40 : 44,
              color: COLORS.inkMuted,
            }}
          >
            {scene.sublabel}
          </div>
        )}
      </div>

      <ShelfLine y={landscape ? 845 : 1360} color={COLORS.ink} />
    </SceneWrapper>
  );
};
