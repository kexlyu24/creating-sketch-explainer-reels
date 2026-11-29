import React from "react";
import { Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { CaptionPill } from "./components/CaptionPill";
import { NotebookCanvas } from "./components/NotebookCanvas";
import { CompareBarsScene } from "./scenes/CompareBarsScene";
import { CurtainTeaserScene } from "./scenes/CurtainTeaserScene";
import { GrowthPayoffScene } from "./scenes/GrowthPayoffScene";
import { OutroCtaScene } from "./scenes/OutroCtaScene";
import { PivotChipScene } from "./scenes/PivotChipScene";
import { ShelfHookScene } from "./scenes/ShelfHookScene";
import { StampRevealScene } from "./scenes/StampRevealScene";
import { SceneData, VideoScript } from "./types";

const renderScene = (scene: SceneData) => {
  switch (scene.type) {
    case "shelf_hook":
      return <ShelfHookScene scene={scene} />;
    case "stamp_reveal":
      return <StampRevealScene scene={scene} />;
    case "compare_bars":
      return <CompareBarsScene scene={scene} />;
    case "pivot_chip":
      return <PivotChipScene scene={scene} />;
    case "curtain_teaser":
      return <CurtainTeaserScene scene={scene} />;
    case "growth_payoff":
      return <GrowthPayoffScene scene={scene} />;
    case "outro_cta":
      return <OutroCtaScene scene={scene} />;
  }
};

export const getTotalDurationFrames = (script: VideoScript, fps: number): number =>
  script.scenes.reduce((acc, s) => acc + Math.max(1, Math.round(s.durationSec * fps)), 0);

export const ExplainerVideo: React.FC<{ script: VideoScript }> = ({ script }) => {
  const { fps, durationInFrames } = useVideoConfig();

  const resolvedBgm =
    script.bgmFile === null ? null : script.bgmFile ?? "audio/bgm.wav";
  const baseBgmVolume = script.bgmVolume ?? 0.14;
  const fadeFrames = Math.round(0.6 * fps);

  let cursorFrame = 0;

  return (
    <NotebookCanvas>
      {/* Automatic subtle looping background music (ducked cleanly under VO) */}
      {resolvedBgm && (
        <Audio
          src={staticFile(resolvedBgm)}
          loop
          volume={(f) => {
            const fadeIn = interpolate(f, [0, fadeFrames], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const fadeOut = interpolate(
              f,
              [Math.max(0, durationInFrames - fadeFrames), durationInFrames],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            return baseBgmVolume * Math.min(fadeIn, fadeOut);
          }}
        />
      )}

      {/* Optional global voiceover track (place MP3/WAV inside public/audio/) */}
      {script.voiceoverFile && (
        <Audio
          src={staticFile(script.voiceoverFile)}
          volume={script.voiceoverVolume ?? 1}
        />
      )}

      {script.scenes.map((scene) => {
        const from = cursorFrame;
        const sceneFrames = Math.max(1, Math.round(scene.durationSec * fps));
        cursorFrame += sceneFrames;

        return (
          <Sequence
            key={scene.id}
            name={scene.id}
            from={from}
            durationInFrames={sceneFrames}
          >
            {renderScene(scene)}
            {script.showCaptions !== false && (
              <CaptionPill
                captions={scene.captions}
                position={script.captionPosition}
              />
            )}

            {/* Timed per-scene SFX cues (royalty-free WAVs in public/sfx/) */}
            {(scene.sfx ?? []).map((cue, idx) => {
              const sfxFrame = Math.max(0, Math.round(cue.atSec * fps));
              if (sfxFrame >= sceneFrames) return null;
              return (
                <Sequence
                  key={`${scene.id}-sfx-${idx}`}
                  from={sfxFrame}
                  durationInFrames={Math.min(
                    Math.round(0.7 * fps),
                    sceneFrames - sfxFrame
                  )}
                >
                  <Audio
                    src={staticFile(`sfx/${cue.sfx}.wav`)}
                    volume={cue.volume ?? 0.6}
                  />
                </Sequence>
              );
            })}
          </Sequence>
        );
      })}
    </NotebookCanvas>
  );
};
