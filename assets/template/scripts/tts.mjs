// 逐段合成配音：读 src/content.json 的 vo，输出 public/voice/<id>.mp3
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import fs from "node:fs";
import path from "node:path";

const content = JSON.parse(fs.readFileSync("src/content.json", "utf8"));
const OUT_DIR = path.resolve("public/voice");
fs.mkdirSync(OUT_DIR, { recursive: true });

const VOICE = content.voice || "zh-CN-YunxiNeural";
const RATE = content.rate || "+22%";

async function synth(id, text, attempt = 1) {
  const file = path.join(OUT_DIR, `${id}.mp3`);
  const tts = new MsEdgeTTS({ enableLogger: false, connectionTimeoutMs: 20000, synthesisTimeoutMs: 60000 });
  try {
    await tts.setMetadata(VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(text, { rate: RATE, pitch: "+0Hz" });
    await new Promise((resolve, reject) => {
      const ws = fs.createWriteStream(file);
      audioStream.on("error", reject);
      audioStream.pipe(ws);
      ws.on("finish", resolve);
      ws.on("error", reject);
    });
    const size = fs.statSync(file).size;
    if (size < 2000) throw new Error("audio too small: " + size);
    return size;
  } catch (e) {
    if (attempt < 4) {
      console.log(`retry ${id} (${attempt}) ${e.message}`);
      await new Promise((r) => setTimeout(r, 1200 * attempt));
      return synth(id, text, attempt + 1);
    }
    throw e;
  } finally {
    try { tts.close(); } catch {}
  }
}

for (const s of content.scenes) {
  const size = await synth(s.id, s.vo);
  console.log(`ok ${s.id} ${size}B  ${s.vo.slice(0, 18)}…`);
}
console.log("done", content.scenes.length, "voice", VOICE, RATE);
