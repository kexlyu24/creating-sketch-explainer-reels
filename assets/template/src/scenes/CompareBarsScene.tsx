import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CartoonChip, CartoonGPU } from "../components/SketchCharacters";
import { PriceTag, SketchBar } from "../components/SketchPrimitives";
import { SceneWrapper } from "../components/SceneWrapper";
import { COLORS, FONTS, isLandscapeCanvas } from "../theme";
import { CompareBarsSceneData } from "../types";

/**
 * 2-product showdown with hanging price tags + horizontal spec bars:
 * - 9:16 Reels: vertical stacked showdown (mirrors TEK101 shot #17).
 * - 16:9 Long Video: widescreen side-by-side showdown with VS badge + wide spec bars below.
 */
export const CompareBarsScene: React.FC<{ scene: CompareBarsSceneData }> = ({
  scene,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const landscape = isLandscapeCanvas(width, height);

  const bottomEnterFrame = Math.round(0.4 * fps);
  const shiftFrame = Math.round(1.5 * fps);
  const bottomTagFrame = Math.round(0.85 * fps);
  const bar1Frame = Math.round(1.75 * fps);
  const bar2Frame = Math.round(2.0 * fps);

  const bottomDrop = spring({
    frame: Math.max(0, frame - bottomEnterFrame),
    fps,
    config: { damping: 14, stiffness: 180 },
  });
  const shiftUp = spring({
    frame: Math.max(0, frame - shiftFrame),
    fps,
    config: { damping: 18, stiffness: 140 },
  });

  const stackOffsetY = interpolate(shiftUp, [0, 1], [0, -60]);
  const bottomY = interpolate(bottomDrop, [0, 1], [landscape ? -160 : -220, 0]);
  const bottomOpacity = interpolate(
    frame,
    [bottomEnterFrame - 2, bottomEnterFrame + 4],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const maxMetric = Math.max(
    scene.topCard.metricValue,
    scene.bottomCard.metricValue,
    1
  );
  const maxBarWidth = landscape ? 1480 : 840;

  const topProduct = (
    <div style={{ position: "relative" }}>
      {scene.topCard.kind === "chip" ? (
        <CartoonChip
          label={scene.topCard.name}
          model={scene.topCard.model ?? scene.topCard.name}
          fillColor={scene.topCard.accentColor}
          size={landscape ? 225 : 220}
        />
      ) : (
        <CartoonGPU
          model={scene.topCard.model ?? scene.topCard.name}
          kind={scene.topCard.kind}
          accentColor={scene.topCard.accentColor}
          scale={landscape ? 1.1 : 1.08}
        />
      )}
      <div
        style={{
          position: "absolute",
          top: -48,
          right: landscape ? -54 : -64,
        }}
      >
        <PriceTag
          text={scene.topCard.price}
          bgColor={scene.topCard.priceColor ?? COLORS.highlightYellow}
          rotateDeg={-6}
          startFrame={2}
        />
      </div>
    </div>
  );

  const bottomProduct = (
    <div
      style={{
        position: "relative",
        transform: `translateY(${bottomY}px)`,
        opacity: bottomOpacity,
      }}
    >
      {scene.bottomCard.kind === "chip" ? (
        <CartoonChip
          label={scene.bottomCard.name}
          model={scene.bottomCard.model ?? scene.bottomCard.name}
          fillColor={scene.bottomCard.accentColor}
          smiling={scene.bottomCard.eyes ?? true}
          size={landscape ? 230 : 225}
        />
      ) : (
        <CartoonGPU
          model={scene.bottomCard.model ?? scene.bottomCard.name}
          kind={scene.bottomCard.kind}
          accentColor={scene.bottomCard.accentColor}
          eyes={scene.bottomCard.eyes ?? true}
          scale={landscape ? 1.14 : 1.12}
        />
      )}
      <div
        style={{
          position: "absolute",
          top: -46,
          right: landscape ? -58 : -68,
        }}
      >
        <PriceTag
          text={scene.bottomCard.price}
          bgColor={scene.bottomCard.priceColor ?? COLORS.white}
          rotateDeg={5}
          startFrame={bottomTagFrame}
        />
      </div>
    </div>
  );

  return (
    <SceneWrapper
      transitionIn={scene.transitionIn}
      shakeAtFrame={bottomEnterFrame + Math.round(0.15 * fps)}
    >
      {landscape ? (
        <div
          style={{
            position: "absolute",
            top: 115,
            left: 140,
            right: 140,
            height: 360,
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-around",
          }}
        >
          {topProduct}
          <div
            style={{
              fontFamily: FONTS.sketch,
              fontSize: 76,
              color: COLORS.alertRed,
              transform: "rotate(-6deg)",
              opacity: bottomOpacity,
              filter: "url(#sketch-wobble)",
            }}
          >
            VS
          </div>
          {bottomProduct}
        </div>
      ) : (
        <div
          style={{
            position: "absolute",
            top: 620 + stackOffsetY,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 38,
          }}
        >
          {topProduct}
          {bottomProduct}
        </div>
      )}

      {/* Horizontal spec bars at bottom */}
      <div
        style={{
          position: "absolute",
          top: landscape ? 560 : 1215,
          left: landscape ? 180 : 110,
          right: landscape ? 180 : 110,
          display: "flex",
          flexDirection: "column",
          gap: landscape ? 30 : 36,
          opacity: interpolate(frame, [bar1Frame - 4, bar1Frame + 4], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <SketchBar
          label={scene.bottomCard.metricLabel}
          widthPx={(scene.bottomCard.metricValue / maxMetric) * maxBarWidth}
          color={scene.bottomCard.barColor}
          startFrame={bar1Frame}
          height={landscape ? 48 : 56}
        />
        <SketchBar
          label={scene.topCard.metricLabel}
          widthPx={(scene.topCard.metricValue / maxMetric) * maxBarWidth}
          color={scene.topCard.barColor}
          startFrame={bar2Frame}
          height={landscape ? 48 : 56}
        />
      </div>
    </SceneWrapper>
  );
};
