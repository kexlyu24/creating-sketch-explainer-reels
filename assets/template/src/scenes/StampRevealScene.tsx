import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CartoonChip, CartoonGPU } from "../components/SketchCharacters";
import { SketchStamp } from "../components/SketchPrimitives";
import { SceneWrapper } from "../components/SceneWrapper";
import { COLORS, FONTS, isLandscapeCanvas } from "../theme";
import { StampRevealSceneData } from "../types";

/**
 * Product card on shelf + rising top emblem/flag + dramatic angled stamp slam
 * with micro screen-shake (mirrors TEK101 shot #6: "BLACKLISTED").
 */
export const StampRevealScene: React.FC<{ scene: StampRevealSceneData }> = ({
  scene,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const landscape = isLandscapeCanvas(width, height);
  const stampFrame = Math.round(scene.stampAtSec * fps);

  const badgeRise = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const badgeY = interpolate(badgeRise, [0, 1], [landscape ? 140 : 180, 0]);
  const pushScale = interpolate(
    frame,
    [0, Math.round(scene.durationSec * fps)],
    [1, 1.06],
    { extrapolateRight: "clamp" }
  );

  return (
    <SceneWrapper transitionIn={scene.transitionIn} shakeAtFrame={stampFrame}>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: landscape ? 185 : 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${pushScale})`,
        }}
      >
        {/* Rising top flag/badge behind the card */}
        <div
          style={{
            marginBottom: landscape ? -26 : -34,
            transform: `translateY(${badgeY}px)`,
            zIndex: 1,
          }}
        >
          <div
            style={{
              width: landscape ? 310 : 340,
              height: landscape ? 180 : 210,
              backgroundColor: scene.badgeTopColor ?? COLORS.alertRed,
              border: `7px solid ${COLORS.ink}`,
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: landscape ? 84 : 92,
              filter: "url(#sketch-wobble)",
            }}
          >
            {scene.badgeTopEmoji ?? "🚩"}
          </div>
        </div>

        {/* Main product */}
        <div style={{ position: "relative", zIndex: 2 }}>
          {scene.cardKind === "chip" ? (
            <CartoonChip
              label={scene.cardLabel ?? "CHIP"}
              model={scene.cardModel ?? scene.cardLabel}
              fillColor={scene.accentColor}
              size={landscape ? 275 : 300}
            />
          ) : (
            <CartoonGPU
              model={scene.cardModel ?? scene.cardLabel}
              kind={scene.cardKind}
              accentColor={scene.accentColor}
              scale={landscape ? 1.48 : 1.55}
            />
          )}

          {/* Slamming stamp across the card */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 5,
            }}
          >
            <SketchStamp
              text={scene.stampText}
              startFrame={stampFrame}
              bgColor={scene.stampColor ?? COLORS.alertRed}
              rotateDeg={-7}
              fontSize={landscape ? 82 : 86}
            />
          </div>
        </div>

        {scene.cardLabel && scene.cardKind !== "chip" && (
          <div
            style={{
              marginTop: landscape ? 20 : 26,
              fontFamily: FONTS.sketch,
              fontSize: landscape ? 54 : 60,
              color: COLORS.ink,
            }}
          >
            {scene.cardLabel}
          </div>
        )}
      </div>
    </SceneWrapper>
  );
};
