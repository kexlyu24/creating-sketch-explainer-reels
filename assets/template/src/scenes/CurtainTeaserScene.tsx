import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  SketchBanner,
  SketchBar,
  SketchStamp,
} from "../components/SketchPrimitives";
import { SceneWrapper } from "../components/SceneWrapper";
import { COLORS, FONTS, isLandscapeCanvas } from "../theme";
import { CurtainTeaserSceneData } from "../types";

/**
 * Hand-scribbled red stage curtains framing a white shrouded mystery product '?'
 * with yellow title badge, animated claim bars, and optional skeptical stamp
 * (mirrors TEK101 shots #9 & #23: "LUSHAN" + "CLAIMED").
 */
export const CurtainTeaserScene: React.FC<{ scene: CurtainTeaserSceneData }> = ({
  scene,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const landscape = isLandscapeCanvas(width, height);

  const curtainOpen = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 120 },
  });
  const curtainX = 110 * curtainOpen;
  const stampFrame =
    scene.stampAtSec !== undefined
      ? Math.round(scene.stampAtSec * fps)
      : undefined;

  return (
    <SceneWrapper transitionIn={scene.transitionIn} shakeAtFrame={stampFrame}>
      <SketchBanner
        text={scene.titleBadge}
        bgColor={scene.titleBadgeColor ?? COLORS.highlightYellow}
        top={landscape ? 46 : 520}
        fontSize={landscape ? 54 : 62}
      />

      {/* Shrouded mystery card */}
      <div
        style={
          landscape
            ? {
                position: "absolute",
                top: 300,
                left: 215,
              }
            : {
                position: "absolute",
                top: 690,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }
        }
      >
        <svg
          width={landscape ? 630 : 660}
          height={landscape ? 268 : 280}
          viewBox="0 0 660 280"
          style={{ filter: "url(#sketch-wobble)" }}
        >
          <path
            d="M 55 246 Q 26 140 68 56 Q 180 20 330 22 Q 480 20 592 56 Q 634 140 605 246 Q 460 224 330 242 Q 200 224 55 246 Z"
            fill={COLORS.white}
            stroke={COLORS.ink}
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <path
            d="M 190 50 Q 214 140 198 228 M 470 50 Q 446 140 462 228"
            stroke="rgba(22,22,26,0.18)"
            strokeWidth="6"
            fill="none"
          />
          <text
            x="330"
            y="184"
            textAnchor="middle"
            fill={COLORS.accentOrange}
            fontFamily={FONTS.sketch}
            fontSize="148"
          >
            ?
          </text>
        </svg>
      </div>

      {/* Left & right hand-scribbled red curtains */}
      {["left", "right"].map((side) => (
        <svg
          key={side}
          width={landscape ? 210 : 190}
          height={landscape ? 840 : 1080}
          viewBox={landscape ? "0 0 210 840" : "0 0 190 1080"}
          style={{
            position: "absolute",
            top: landscape ? 0 : 460,
            [side]:
              (landscape ? -65 : -80) -
              (side === "left" ? curtainX * 0.25 : curtainX * 0.25),
            filter: "url(#sketch-wobble)",
          }}
        >
          {[22, 48, 76, 106, 134, 160].map((x, idx) => (
            <path
              key={x}
              d={
                landscape
                  ? `M ${x} ${16 + (idx % 2) * 20} Q ${x + (idx % 2 ? 12 : -12)} 410 ${x} ${805 - (idx % 3) * 22}`
                  : `M ${x} ${20 + (idx % 2) * 30} Q ${x + (idx % 2 ? 12 : -12)} 520 ${x} ${1020 - (idx % 3) * 28}`
              }
              stroke={COLORS.alertRed}
              strokeWidth="22"
              strokeLinecap="round"
              fill="none"
            />
          ))}
        </svg>
      ))}

      {/* Animated claim bars */}
      <div
        style={
          landscape
            ? {
                position: "absolute",
                top: 280,
                left: 940,
                right: 215,
                display: "flex",
                flexDirection: "column",
                gap: 40,
              }
            : {
                position: "absolute",
                top: 1060,
                left: 165,
                right: 165,
                display: "flex",
                flexDirection: "column",
                gap: 36,
              }
        }
      >
        {scene.claims.map((claim, idx) => (
          <SketchBar
            key={`${claim.label}-${idx}`}
            label={claim.label}
            widthPx={(claim.widthPct / 100) * (landscape ? 720 : 740)}
            color={claim.color}
            startFrame={Math.round(claim.atSec * fps)}
            height={landscape ? 46 : 44}
          />
        ))}
      </div>

      {/* Optional skeptical stamp */}
      {scene.stampText && stampFrame !== undefined && (
        <div
          style={
            landscape
              ? {
                  position: "absolute",
                  top: 525,
                  left: 385,
                  zIndex: 10,
                }
              : {
                  position: "absolute",
                  top: 865,
                  right: 150,
                  zIndex: 10,
                }
          }
        >
          <SketchStamp
            text={scene.stampText}
            startFrame={stampFrame}
            bgColor={COLORS.alertRed}
            rotateDeg={-8}
            fontSize={64}
          />
        </div>
      )}
    </SceneWrapper>
  );
};
