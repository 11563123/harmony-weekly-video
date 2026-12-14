import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { C } from "./theme";
import { SCENES, TOTAL_FRAMES } from "./timeline";
import { Grain, Progress, useAppFonts } from "./components/anim";
import rawContent from "./content.json";
import type { Project } from "./spec";
import { SceneRenderer } from "./scenes/render";

const content = rawContent as unknown as Project;

export const HarmonyWeekly: React.FC = () => {
  useAppFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      {content.voiceFile ? (
        <Audio src={staticFile(content.voiceFile)} />
      ) : null}
      {SCENES.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
          <SceneRenderer scene={s} audio={s.audioFrames} />
          {content.voiceFile ? null : (
            <Sequence from={s.lead} durationInFrames={s.audioFrames} name="vo">
              <Audio src={staticFile(`voice/${s.id}.${content.voiceExt ?? "mp3"}`)} />
            </Sequence>
          )}
        </Sequence>
      ))}
      <Progress total={TOTAL_FRAMES} />
      <Grain />
    </AbsoluteFill>
  );
};
