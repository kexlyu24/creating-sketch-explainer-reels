import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS, isLandscapeCanvas, LAYOUT } from "../theme";
import { CaptionLine, CaptionPosition } from "../types";

interface CaptionPillProps {
  captions: CaptionLine[];
  position?: CaptionPosition;
}

/**
 * Floating off-white rounded caption pill with progressive word reveal and
 * bright yellow highlight box on emphasized keywords.
 * - 9:16 Reels/Shorts: defaults to top pill (y = 300px) matching TEK101.
 * - 16:9 Long Video: defaults to bottom YouTube-subtitle pill (bottom = 44px).
 */
export const CaptionPill: React.FC<CaptionPillProps> = ({
  captions,
  position,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const activeLine = captions.find((c) => t >= c.startSec && t < c.endSec);
  if (!activeLine) return null;

  const landscape = isLandscapeCanvas(width, height);
  const resolvedPos: CaptionPosition =
    position ?? (landscape ? "bottom" : "top");

  const localFrame = Math.max(0, Math.round((t - activeLine.startSec) * fps));
  const enterScale = spring({
    frame: localFrame,
    fps,
    config: { damping: 18, stiffness: 260, mass: 0.6 },
    from: 0.94,
    to: 1,
  });

  const verticalStyle: React.CSSProperties =
    resolvedPos === "bottom"
      ? { bottom: landscape ? LAYOUT.landscapeCaptionBottom : 340 }
      : { top: landscape ? 36 : LAYOUT.captionTop };

  return (
    <div
      style={{
        position: "absolute",
        ...verticalStyle,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        padding: landscape ? "0 120px" : "0 72px",
        zIndex: 50,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: COLORS.pillBg,
          borderRadius: 18,
          padding: landscape ? "14px 30px" : "18px 34px",
          boxShadow: `0 8px 24px ${COLORS.pillShadow}, 0 2px 4px rgba(0,0,0,0.05)`,
          transform: `scale(${enterScale})`,
          maxWidth: landscape ? 1440 : 880,
          textAlign: "center",
          lineHeight: landscape ? 1.28 : 1.32,
          fontFamily: FONTS.caption,
          fontSize: landscape ? 38 : 44,
          fontWeight: 800,
          letterSpacing: "-0.015em",
        }}
      >
        {activeLine.words.map((word, idx) => {
          const isSpoken = t >= word.atSec;
          const isCurrent =
            isSpoken &&
            (idx === activeLine.words.length - 1 ||
              t < activeLine.words[idx + 1].atSec);

          const showHighlight = Boolean(word.highlight && isSpoken);

          return (
            <React.Fragment key={`${word.text}-${idx}`}>
              <span
                style={{
                  display: "inline-block",
                  padding: showHighlight ? "2px 10px" : "2px 2px",
                  borderRadius: 8,
                  backgroundColor: showHighlight
                    ? COLORS.highlightYellow
                    : "transparent",
                  color: isSpoken ? COLORS.ink : COLORS.captionDim,
                  transform: isCurrent ? "translateY(-1px)" : "none",
                }}
              >
                {word.text}
              </span>
              {idx < activeLine.words.length - 1 ? " " : ""}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
