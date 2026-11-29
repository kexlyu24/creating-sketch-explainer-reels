import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS, LAYOUT } from "../theme";

/**
 * Warm cream notebook graph-paper background (#eee8dd) + reusable SVG
 * displacement filter so vector strokes get the organic hand-drawn feel.
 */
export const NotebookCanvas: React.FC<{ children?: React.ReactNode }> = ({
  children,
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.paper,
        backgroundImage: `
          linear-gradient(to right, ${COLORS.gridLine} 2px, transparent 2px),
          linear-gradient(to bottom, ${COLORS.gridLine} 2px, transparent 2px)
        `,
        backgroundSize: `${LAYOUT.gridSize}px ${LAYOUT.gridSize}px`,
        backgroundPosition: "20px 20px",
        overflow: "hidden",
      }}
    >
      {/* Hidden SVG filter registry for hand-drawn ink wobble */}
      <svg
        width="0"
        height="0"
        style={{ position: "absolute", pointerEvents: "none" }}
      >
        <defs>
          <filter id="sketch-wobble" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence
              type="turbulence"
              baseFrequency="0.022"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="2.6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      {children}
    </AbsoluteFill>
  );
};
