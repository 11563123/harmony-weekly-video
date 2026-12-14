export type Accent = "blue" | "amber";

export type HeroSpec = {
  kind: "hero";
  kicker: string;
  lines: [string, string];
  sub: string;
  band?: string;
};

export type ChapterSpec = {
  kind: "chapter";
  num: string;
  title: string;
  sub: string;
  small?: string;
  accent: Accent;
  marquee?: string;
};

export type StatsSpec = {
  kind: "stats";
  kicker: string;
  primary: { text: string; label: string; circle?: boolean };
  secondary?: { to: number; suffix?: string; label: string };
  chips?: string[];
  caption?: string;
};

export type ProductSpec = {
  kind: "product";
  kicker: string;
  eyebrow: string;
  title: string;
  tags: string[];
  badge?: string;
  visual?: "fold";
};

export type PhasesSpec = {
  kind: "phases";
  kicker: string;
  title: string;
  badge?: string;
  chips?: string[];
  phases: string[];
  tags?: string[];
  caption?: string;
};

export type CardsSpec = {
  kind: "cards";
  kicker: string;
  title: string;
  stamp?: string;
  meta?: string;
  band?: string;
  underline?: boolean;
  cards: { name: string; desc: string }[];
  caption?: string;
};

export type RowsSpec = {
  kind: "rows";
  kicker: string;
  title: string;
  scramble?: boolean;
  sub?: string;
  chips?: string[];
  rows: { left: string; right: string }[];
  caption?: string;
};

export type OutroSpec = {
  kind: "outro";
  lead: string;
  lines: [string, string];
  card: { label: string; text: string };
};

export type SceneSpec =
  | HeroSpec
  | ChapterSpec
  | StatsSpec
  | ProductSpec
  | PhasesSpec
  | CardsSpec
  | RowsSpec
  | OutroSpec;

export type SceneData = {
  id: string;
  lead: number;
  tail: number;
  /** 外来配音模式下：该场景结束后额外停留的帧数（仅末场常用） */
  hold?: number;
  page?: string;
  header?: boolean;
  vo: string;
  spec: SceneSpec;
};

export type Project = {
  /** 外来配音：public/ 下的整段配音文件名（如 "voice.wav"）。存在时忽略 lead/tail，按 audio.json 逐场景铺满 */
  voiceFile?: string;
  /** 配音文件扩展名，默认 mp3（TTS 模式） */
  voiceExt?: "mp3" | "wav" | "m4a";
  brand: string;
  date: string;
  header: string;
  voice: string;
  rate: string;
  scenes: SceneData[];
};
