import audio from "./audio.json";
import rawContent from "./content.json";
import type { Project, SceneData } from "./spec";
import { FPS } from "./theme";

const content = rawContent as unknown as Project;
const DUR = audio as Record<string, number>;

export type BuiltScene = SceneData & { from: number; dur: number; audioFrames: number };

const isVoiceFile = !!content.voiceFile;
export const IS_VOICE_FILE = isVoiceFile;

let cursor = 0;
export const SCENES: BuiltScene[] = content.scenes.map((s) => {
  const audioFrames = Math.round((DUR[s.id] ?? 0) * FPS);
  // 外来配音：整段音频连续播放，lead/tail 不再插空白，避免与真实录音错位
  const dur = isVoiceFile
    ? Math.max(1, audioFrames + (s.hold ?? 0))
    : s.lead + audioFrames + s.tail;
  const built: BuiltScene = { ...s, from: cursor, dur, audioFrames };
  cursor += dur;
  return built;
});

export const TOTAL_FRAMES = SCENES.reduce((a, s) => a + s.dur, 0);
export const TOTAL_SECONDS = TOTAL_FRAMES / FPS;
