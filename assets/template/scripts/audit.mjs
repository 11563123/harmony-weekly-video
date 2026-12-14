// 成片自动审计：规格 / 时长 / 响度 / 定格与空场
// 用法：node scripts/audit.mjs [out/video.mp4]
//
// 只报「候选」，不替人判断好看与否。定格候选要回看真实画面：
// 有意的停稳阅读是合法的，无信息变化的干等才是问题。
import { spawnSync } from "node:child_process";
import fs from "node:fs";

const file = process.argv[2] ?? "out/video.mp4";
if (!fs.existsSync(file)) {
  console.error(`找不到 ${file}`);
  process.exit(1);
}

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 28 });
  return { out: r.stdout ?? "", err: r.stderr ?? "", code: r.status };
};

const fail = [];
const warn = [];

// ---------- 1. 规格 ----------
const probe = JSON.parse(
  run("ffprobe", ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", file]).out
);
const v = probe.streams.find((s) => s.codec_type === "video");
const a = probe.streams.find((s) => s.codec_type === "audio");
const dur = parseFloat(probe.format.duration);
const [num, den] = (v.avg_frame_rate || "0/1").split("/").map(Number);
const fps = den ? num / den : 0;

console.log("—— 规格 ——");
console.log(`  ${v.width}×${v.height}  ${v.codec_name}  ${fps.toFixed(2)}fps  帧数≈${v.nb_frames ?? "?"}`);
console.log(`  时长 ${dur.toFixed(2)}s   ${a ? `${a.codec_name} ${a.sample_rate}Hz ${a.channels}ch` : "无音轨"}`);

if (v.width !== 1080 || v.height !== 1920) fail.push(`画幅 ${v.width}×${v.height}，应为 1080×1920`);
if (Math.abs(fps - 30) > 0.05) fail.push(`帧率 ${fps.toFixed(2)}，应为 30`);
if (dur > 60) fail.push(`时长 ${dur.toFixed(2)}s 超过 60 秒`);
if (!a) fail.push("没有音轨");
if (v.codec_name !== "h264") warn.push(`视频编码 ${v.codec_name}，惯例 h264`);

// ---------- 2. 响度 ----------
const vd = run("ffmpeg", ["-hide_banner", "-i", file, "-af", "volumedetect", "-f", "null", "-"]).err;
const meanV = parseFloat((vd.match(/mean_volume:\s*(-?[\d.]+)/) || [])[1]);
const maxV = parseFloat((vd.match(/max_volume:\s*(-?[\d.]+)/) || [])[1]);
const maxDb = parseFloat((vd.match(/max_volume:\s*(-?[\d.]+)/) || [])[1]);
console.log("\n—— 响度 ——");
console.log(`  平均 ${Number.isNaN(meanV) ? "?" : meanV.toFixed(1)}dB   峰值 ${Number.isNaN(maxV) ? "?" : maxV.toFixed(1)}dB`);
if (!Number.isNaN(maxDb) && maxDb > -1.0) fail.push(`峰值 ${maxDb}dB 高于 -1.0dB，需重新母带`);
if (!Number.isNaN(meanV) && meanV < -30) warn.push(`平均响度偏低 ${meanV}dB`);

// ---------- 3. 定格 / 空场扫描 ----------
// 每 10 帧取一帧，读 signalstats 的 YAVG(平均亮度) 与 YDIF(与上一帧的差异)
const meta = run("ffmpeg", [
  "-hide_banner", "-i", file,
  "-vf", "select='not(mod(n\\,10))',signalstats,metadata=mode=print",
  "-f", "null", "-",
]);
const blob = meta.out + "\n" + meta.err;

const rows = [];
let cur = null;
for (const line of blob.split("\n")) {
  const t = line.match(/pts_time:([\d.]+)/);
  if (t) { if (cur) rows.push(cur); cur = { t: parseFloat(t[1]) }; continue; }
  if (!cur) continue;
  const y = line.match(/YAVG=([\d.]+)/); if (y) cur.yavg = parseFloat(y[1]);
  const d = line.match(/YDIF=([\d.]+)/); if (d) cur.ydif = parseFloat(d[1]);
}
if (cur) rows.push(cur);

const step = 10 / (fps || 30);
const staticRuns = [];
let run0 = null;
for (const r of rows) {
  const still = r.ydif !== undefined && r.ydif < 0.6;
  if (still) {
    if (!run0) run0 = { from: r.t, to: r.t, yavg: r.yavg };
    else run0.to = r.t;
  } else if (run0) {
    if (run0.to - run0.from >= 1.2) staticRuns.push(run0);
    run0 = null;
  }
}
if (run0 && run0.to - run0.from >= 1.2) staticRuns.push(run0);

const blanks = rows.filter((r) => r.yavg !== undefined && (r.yavg < 12 || r.yavg > 244));

console.log("\n—— 动态 ——");
console.log(`  采样 ${rows.length} 点（每 ${step.toFixed(2)}s）`);
if (staticRuns.length) {
  console.log(`  定格候选 ${staticRuns.length} 段：`);
  staticRuns.forEach((r) =>
    console.log(`    ${r.from.toFixed(2)}–${r.to.toFixed(2)}s（${(r.to - r.from).toFixed(2)}s，YAVG ${r.yavg?.toFixed(0)}）`)
  );
  warn.push(`${staticRuns.length} 段静止 ≥1.2s，逐段回看是否有内容变化`);
} else console.log("  无明显长时间定格");
if (blanks.length) {
  console.log(`  疑似空场/白闪 ${blanks.length} 点：${blanks.map((b) => b.t.toFixed(1) + "s").join(", ")}`);
  warn.push("存在极亮/极暗采样点，确认是否为有意的快过渡");
} else console.log("  无极端亮度采样点");

// ---------- 4. 场景时长表 ----------
if (fs.existsSync("src/audio.json")) {
  const audio = JSON.parse(fs.readFileSync("src/audio.json", "utf8"));
  const content = JSON.parse(fs.readFileSync("src/content.json", "utf8"));
  const voice = !!content.voiceFile;
  let t = 0;
  console.log("\n—— 场景 ——");
  for (const s of content.scenes) {
    const fr = Math.round((audio[s.id] ?? 0) * 30);
    const d = voice ? Math.max(1, fr + (s.hold ?? 0)) : s.lead + fr + s.tail;
    const label = s.spec.title ?? s.spec.lines?.join("") ?? s.spec.kind;
    console.log(`  ${s.id}  ${(t / 30).toFixed(2)}s +${(d / 30).toFixed(2)}s  ${String(s.spec.kind).padEnd(8)} ${label}`);
    t += d;
  }
  console.log(`  合计 ${(t / 30).toFixed(2)}s`);
}

// ---------- 结论 ----------
console.log("\n—— 结论 ——");
if (fail.length) {
  console.log("  ❌ 不合格：");
  fail.forEach((f) => console.log("     · " + f));
} else console.log("  ✅ 硬指标通过");
if (warn.length) {
  console.log("  ⚠️ 需人工确认：");
  warn.forEach((w) => console.log("     · " + w));
}
console.log("\n  注意：技术通过 ≠ 视觉通过。抽帧逐张看，再下结论。");
process.exit(fail.length ? 1 : 0);
