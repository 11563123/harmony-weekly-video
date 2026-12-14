// 响度标准化（loudnorm 会把采样率升到 96k，这里压回 48k 保证平台兼容）
// 响度标准化：out/video-raw.mp4 → out/video.mp4（-16 LUFS / 峰值 -1.5dB）
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const raw = "out/video-raw.mp4";
const final = "out/video.mp4";
if (!fs.existsSync(raw)) {
  console.error("缺少 out/video-raw.mp4，请先 npm run render");
  process.exit(1);
}
execFileSync(
  "ffmpeg",
  ["-v", "error", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-y", final],
  { stdio: "inherit" }
);
fs.unlinkSync(raw);
const d = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration,size", "-of", "default=noprint_wrappers=1", final]).toString();
console.log(d.trim());
