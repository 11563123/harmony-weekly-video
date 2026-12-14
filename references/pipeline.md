# 技术流程与排错

## 命令

```bash
npm install        # 首次，约 45s
npm run tts        # 配音（需要联网，走 Edge Read Aloud）
npm run audio      # 量时长 → src/audio.json
npm run render     # 出片 → out/video-raw.mp4
npm run master     # 响度标准化 → out/video.mp4
npm run build      # 以上四步串起来
npm run studio     # 实时预览（改 content.json 热更新）
```

单帧调试比重渲快 20 倍，改完先看单帧：

```bash
npx remotion still HarmonyWeekly out/probe.png --frame=300
```

## 环境要求

- Node ≥ 18（推荐 22）
- ffmpeg / ffprobe 在 PATH 里
- 首次 `npm run render` 会自动下载 Chrome Headless Shell（约 150MB），之后离线可跑
- 配音依赖 `msedge-tts` 访问 `speech.platform.bing.com`，需要外网

## 渲染耗时

- 1750 帧 1080×1920：常态 3–5 分钟
- 含 16 行走马带的版本可能到 10–13 分钟（斜向大画布文字节点多）
- 嫌慢：`--concurrency=8`（默认按 CPU 核数）

## 常见错误

| 现象 | 原因 | 处理 |
|---|---|---|
| `Cannot find module 'x.mp3'` | 音频没生成 | 先 `npm run tts` |
| 成片时长不对 | `audio.json` 是旧的 | 重跑 `npm run audio` |
| 中文显示成方块 | `public/fonts/` 缺字体 | 从模板重新拷贝三个 otf |
| `Duration of composition is N` | 帧号超出 | 用 `TOTAL_FRAMES - 1` 以内 |
| TTS 报 `Stream closed before synthesis` | 网络抖动 | 脚本已内置 3 次重试，仍失败就重跑 |
| 音量忽大忽小 | 没跑 master | `npm run master` 会做 -16 LUFS 标准化 |
| 玻璃面板是死板色块 | `backdrop-filter` 在 headless 失效 | 靠深色叠层 + 高光边 + 流光模拟，不要改回纯白 |

## 成片校验

```bash
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height \
  -of default=noprint_wrappers=1 out/video.mp4
ffmpeg -hide_banner -i out/video.mp4 -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume"
```

合格线：1080×1920 / h264+aac / ≤60s / 峰值 ≈ -1.5dB。
