// 外来配音模式：把一段真实配音铺到各场景，生成 src/audio.json
// 用法：node scripts/voice-file.mjs --src "C:\path\voicebox.wav"
//
// 前置：content.json 顶部写 voiceFile（如 "voice.wav"），
//       工程根放 voice-map.json：{ "s01": 1.97, "s02": 1.09, ... }（秒，按场景顺序切点）
// 说明：只切「时间」，不切「音频文件」。整段配音连续播放，避免在词中间切断。
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const getArg = (k, d) => {
  const i = args.indexOf(k);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};

const content = JSON.parse(fs.readFileSync("src/content.json", "utf8"));
if (!content.voiceFile) {
  console.error("content.json 没有 voiceFile 字段，这是 TTS 模式，请用 npm run tts / npm run audio");
  process.exit(1);
}
const FPS = 30;
const mapPath = getArg("--map", "voice-map.json");
if (!fs.existsSync(mapPath)) {
  console.error(`缺少 ${mapPath}：需要 { "${content.scenes[0]?.id ?? "s01"}": 秒数, ... }`);
  process.exit(1);
}
const map = JSON.parse(fs.readFileSync(mapPath, "utf8"));

const ids = content.scenes.map((s) => s.id);
const missing = ids.filter((id) => typeof map[id] !== "number");
if (missing.length) {
  console.error(`voice-map.json 缺少场景：${missing.join(", ")}`);
  process.exit(1);
}
const extra = Object.keys(map).filter((k) => !ids.includes(k));
if (extra.length) console.warn(`⚠️ voice-map.json 有 content.json 不存在的场景：${extra.join(", ")}`);

// 帧对齐：把每个切点吸附到整帧，保证 sum(帧) 精确
let accSec = 0;
const out = {};
const rows = [];
for (const s of content.scenes) {
  accSec += map[s.id];
  const totalFrames = Math.round(accSec * FPS);
  const prevFrames = rows.length ? rows.reduce((a, r) => a + r.frames, 0) : 0;
  const frames = totalFrames - prevFrames;
  out[s.id] = Number((frames / FPS).toFixed(4));
  rows.push({ id: s.id, sec: map[s.id], frames, hold: s.hold ?? 0 });
}
const totalFrames = rows.reduce((a, r) => a + r.frames, 0);
const holdFrames = rows.reduce((a, r) => a + r.hold, 0);

fs.writeFileSync("src/audio.json", JSON.stringify(out, null, 2));

// 配音落位
const src = getArg("--src", null);
if (src) {
  const dst = path.join("public", content.voiceFile);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(path.resolve(src), dst);
  console.log(`配音已复制 → ${dst}`);
} else if (!fs.existsSync(path.join("public", content.voiceFile))) {
  console.error(`public/${content.voiceFile} 不存在，请传 --src`);
  process.exit(1);
}

// 与真实音频长度对账
let realSec = null;
try {
  realSec = parseFloat(
    execFileSync("ffprobe", [
      "-v", "error", "-show_entries", "format=duration",
      "-of", "csv=p=0", path.join("public", content.voiceFile),
    ]).toString().trim()
  );
} catch { /* 忽略 */ }

console.table(rows.map((r) => ({ 场景: r.id, 口播秒: r.sec, 帧: r.frames, 停帧: r.hold })));
console.log(`\n配音总长 ${realSec !== null ? realSec.toFixed(2) : "?"}s ／ 场景合计 ${(totalFrames / FPS).toFixed(2)}s`);
console.log(`成片 ${((totalFrames + holdFrames) / FPS).toFixed(2)}s（${totalFrames + holdFrames} 帧 @${FPS}fps）`);
if (realSec !== null && Math.abs(realSec - totalFrames / FPS) > 0.12) {
  console.log("⚠️ 场景合计与配音实际长度差 >0.12s：检查 voice-map.json 是否漏了或多了尾部");
}
if ((totalFrames + holdFrames) / FPS > 60) console.log("⚠️ 超过 60 秒线");
