// 量出每段配音时长，写入 src/audio.json（时间轴按真实音频长度排）
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const content = JSON.parse(fs.readFileSync("src/content.json", "utf8"));
const out = {};
let total = 0;

for (const s of content.scenes) {
  const f = `public/voice/${s.id}.mp3`;
  const d = parseFloat(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim()
  );
  out[s.id] = Number(d.toFixed(3));
  total += d;
}

fs.writeFileSync("src/audio.json", JSON.stringify(out, null, 2));

const withPad = content.scenes.reduce((a, s) => a + s.lead + Math.round(out[s.id] * 30) + s.tail, 0);
console.log(`口播总长 ${total.toFixed(2)}s ／ 成片 ${(withPad / 30).toFixed(2)}s（${withPad} 帧）`);
if (total > 56) console.log("⚠️ 口播偏长：成片可能超过 60 秒，考虑提速 rate 或删句");
