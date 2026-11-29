import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CartoonChip, CartoonGPU } from "../components/SketchCharacters";
import { SketchBanner } from "../components/SketchPrimitives";
import { SceneWrapper } from "../components/SceneWrapper";
import { COLORS, FONTS, isLandscapeCanvas } from "../theme";
import { ShelfHookSceneData } from "../types";

/**
 * Horizontal shelf pan across familiar brands/items ending on the challenger
 * (mirrors TEK101 shots #1-#5: Nvidia -> AMD -> Intel -> Apple -> ARM -> Challenger).
 */
export const ShelfHookScene: React.FC<{ scene: ShelfHookSceneData }> = ({
  scene,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const landscape = isLandscapeCanvas(width, height);
  const totalFrames = Math.round(scene.durationSec * fps);
  const count = Math.max(1, scene.items.length);
  const framesPerItem = totalFrames / count;
  const spacing = width;

  // Step through each item with snappy spring pauses
  let panX = 0;
  for (let i = 1; i < count; i++) {
    const startF = Math.round(i * framesPerItem) - Math.round(0.16 * fps);
    const p =
      frame < startF
        ? 0
        : spring({
            frame: frame - startF,
            fps,
            config: { damping: 18, stiffness: 150, mass: 0.75 },
          });
    panX -= spacing * p;
  }

  return (
    <SceneWrapper transitionIn={scene.transitionIn}>
      <SketchBanner
        text={scene.bannerText}
        bgColor={scene.bannerColor ?? COLORS.bannerGreen}
        top={landscape ? 52 : 490}
        fontSize={landscape ? 54 : 52}
      />

      {/* Sliding track of items */}
      <div
        style={{
          position: "absolute",
          top: landscape ? 215 : 690,
          left: 0,
          width: count * spacing,
          height: landscape ? 560 : 500,
          display: "flex",
          transform: `translateX(${panX}px)`,
        }}
      >
        {scene.items.map((item, idx) => {
          const itemCenterFrame = idx * framesPerItem;
          const qOpacity = item.showQuestionMark
            ? interpolate(
                frame,
                [itemCenterFrame + 6, itemCenterFrame + 16],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              )
            : 0;

          return (
            <div
              key={`${item.label}-${idx}`}
              style={{
                width: spacing,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              {item.kind === "chip" ? (
                <CartoonChip
                  label={item.sublabel ?? item.label}
                  model={item.model ?? item.label}
                  fillColor={item.chipFill ?? item.accentColor}
                  size={landscape ? 275 : 250}
                />
              ) : (
                <CartoonGPU
                  model={item.model ?? item.label}
                  kind={item.kind}
                  accentColor={item.accentColor}
                  scale={landscape ? 1.5 : 1.35}
                />
              )}

              <div
                style={{
                  marginTop: landscape ? 24 : 22,
                  fontFamily: FONTS.sketch,
                  fontSize: landscape ? 78 : 72,
                  color: COLORS.ink,
                  letterSpacing: "0.05em",
                }}
              >
                {item.label}
              </div>

              {item.showQuestionMark && (
                <div
                  style={{
                    position: "absolute",
                    right: landscape ? 430 : 120,
                    top: landscape ? 42 : 60,
                    fontFamily: FONTS.sketch,
                    fontSize: landscape ? 132 : 120,
                    color: COLORS.accentOrange,
                    opacity: qOpacity,
                  }}
                >
                  ?
                </div>
              )}
            </div>
          );
        })}
      </div>
    </SceneWrapper>
  );
};
