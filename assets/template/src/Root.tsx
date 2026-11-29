import React from "react";
import { Composition } from "remotion";
import { CpuShowcase } from "./CpuShowcase";
import { exampleScript } from "./data/exampleScript";
import { ExplainerVideo, getTotalDurationFrames } from "./ExplainerVideo";
import { GpuShowcase } from "./GpuShowcase";
import { VIDEO_CONFIG, VIDEO_FORMATS } from "./theme";
import { VideoScript } from "./types";

export const RemotionRoot: React.FC = () => {
  const totalFrames = getTotalDurationFrames(exampleScript, VIDEO_CONFIG.fps);
  const preferLong = exampleScript.format === "16:9";

  const reelComp = (
    <Composition
      key="ExplainerReel"
      id="ExplainerReel"
      component={ExplainerVideo}
      durationInFrames={totalFrames}
      fps={VIDEO_FORMATS["9:16"].fps}
      width={VIDEO_FORMATS["9:16"].width}
      height={VIDEO_FORMATS["9:16"].height}
      defaultProps={{ script: exampleScript } satisfies { script: VideoScript }}
    />
  );

  const longComp = (
    <Composition
      key="ExplainerLong"
      id="ExplainerLong"
      component={ExplainerVideo}
      durationInFrames={totalFrames}
      fps={VIDEO_FORMATS["16:9"].fps}
      width={VIDEO_FORMATS["16:9"].width}
      height={VIDEO_FORMATS["16:9"].height}
      defaultProps={{ script: exampleScript } satisfies { script: VideoScript }}
    />
  );

  return (
    <>
      {preferLong ? longComp : reelComp}
      {preferLong ? reelComp : longComp}
      <Composition
        id="GpuShowcase"
        component={GpuShowcase}
        durationInFrames={3}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />
      <Composition
        id="CpuShowcase"
        component={CpuShowcase}
        durationInFrames={4}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />
    </>
  );
};
