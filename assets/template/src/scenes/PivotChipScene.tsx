import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CartoonChip, CartoonGPU } from "../components/SketchCharacters";
import { SceneWrapper } from "../components/SceneWrapper";
import { isLandscapeCanvas } from "../theme";
import { PivotChipSceneData } from "../types";

/**
 * Dramatic narrative pivot: old product spins 360deg and gets knocked off-screen
 * by a smiling topic chip dropping from above (mirrors TEK101 shots #18-#19).
 */
export const PivotChipScene: React.FC<{ scene: PivotChipSceneData }> = ({
  scene,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const landscape = isLandscapeCanvas(width, height);
  const pivotFrame = Math.round(scene.pivotAtSec * fps);

  const spin = interpolate(frame, [0, pivotFrame], [0, 360], {
    extrapolateRight: "clamp",
  });

  const dropProgress =
    frame < pivotFrame
      ? 0
      : spring({
          frame: frame - pivotFrame,
          fps,
          config: { damping: 13, stiffness: 170 },
        });

  const outgoingY = interpolate(
    dropProgress,
    [0, 1],
    [0, landscape ? height : 1200]
  );
  const incomingY = interpolate(
    dropProgress,
    [0, 1],
    [landscape ? -height : -1000, 0]
  );

  const stageInsets: React.CSSProperties = landscape
    ? { position: "absolute", top: 0, left: 0, right: 0, bottom: 170 }
    : { position: "absolute", inset: 0 };

  return (
    <SceneWrapper
      transitionIn={scene.transitionIn}
      shakeAtFrame={pivotFrame + Math.round(0.1 * fps)}
    >
      {/* Outgoing spinning GPU or CPU */}
      <div
        style={{
          ...stageInsets,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `translateY(${outgoingY}px) rotate(${spin}deg)`,
        }}
      >
        {scene.outgoingKind === "chip" ? (
          <CartoonChip
            label={scene.outgoingModel ?? "CPU"}
            model={scene.outgoingModel}
            fillColor={scene.outgoingAccent}
            size={landscape ? 290 : 280}
          />
        ) : (
          <CartoonGPU
            model={scene.outgoingModel}
            kind={scene.outgoingKind ?? "gpu-triple"}
            accentColor={scene.outgoingAccent}
            scale={landscape ? 1.38 : 1.25}
          />
        )}
      </div>

      {/* Incoming smiling topic chip */}
      <div
        style={{
          ...stageInsets,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `translateY(${incomingY}px)`,
        }}
      >
        <CartoonChip
          label={scene.incomingLabel}
          model={scene.incomingModel ?? scene.incomingLabel}
          fillColor={scene.incomingColor}
          smiling
          radiating={frame > pivotFrame + 16}
          size={320}
        />
      </div>
    </SceneWrapper>
  );
};
