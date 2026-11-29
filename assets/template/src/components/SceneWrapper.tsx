import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionKind } from "../types";

interface SceneWrapperProps {
  transitionIn?: TransitionKind;
  shakeAtFrame?: number;
  children: React.ReactNode;
}

/**
 * Handles directional slide, diagonal paper-wipe, zoom-in, and impact
 * micro-shake transitions observed in the TEK101 reference breakdown.
 */
export const SceneWrapper: React.FC<SceneWrapperProps> = ({
  transitionIn = "cut",
  shakeAtFrame,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const progress = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 180, mass: 0.8 },
  });

  let transform = "";
  let clipPath: string | undefined;

  const wipeFrames = Math.max(4, Math.round(0.24 * fps));
  const shakeFrames = Math.max(4, Math.round(0.24 * fps));

  if (transitionIn === "slide-left") {
    const x = interpolate(progress, [0, 1], [width, 0]);
    transform = `translateX(${x}px)`;
  } else if (transitionIn === "slide-up") {
    const y = interpolate(progress, [0, 1], [height, 0]);
    transform = `translateY(${y}px)`;
  } else if (transitionIn === "zoom") {
    const s = interpolate(progress, [0, 1], [1.22, 1]);
    transform = `scale(${s})`;
  } else if (transitionIn === "diagonal-wipe") {
    const p = interpolate(frame, [0, wipeFrames], [0, 140], {
      extrapolateRight: "clamp",
    });
    clipPath = `polygon(0 0, ${p}% 0, ${Math.max(0, p - 30)}% 100%, 0 100%)`;
  }

  // Impact micro-shake (e.g., when a stamp slams down)
  if (shakeAtFrame !== undefined && frame >= shakeAtFrame && frame < shakeAtFrame + shakeFrames) {
    const t = (frame - shakeAtFrame) / fps;
    const decay = 1 - (frame - shakeAtFrame) / shakeFrames;
    const dx = Math.sin(t * 145) * 14 * decay;
    const dy = Math.cos(t * 185) * 10 * decay;
    transform = `${transform} translate(${dx}px, ${dy}px)`.trim();
  }

  return (
    <AbsoluteFill
      style={{
        transform: transform || undefined,
        clipPath,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
