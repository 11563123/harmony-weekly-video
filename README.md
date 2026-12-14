# harmony-weekly-video

把文字或图文素材做成 **竖屏资讯短视频**（1080×1920、≤60 秒、男声口播）的 WorkBuddy 技能。视觉体系、动效库、时间轴全部固化，**只需写一个 `content.json`**，其余自动生成。

| 封面（描边光扫） | 转场（斜向走马带 + 流光玻璃） |
|---|---|
| ![cover](docs/preview/01-cover.png) | ![chapter](docs/preview/02-chapter.png) |

| 数据（脉冲环 + 巨号数字） | 清单（四行 + 荧光笔） |
|---|---|
| ![stats](docs/preview/03-stats.png) | ![list](docs/preview/04-list.png) |

## 它解决什么

一批周报文字、或几张推送长图 → 一条 55–59 秒的短视频，流程是固定的八步：

1. 读图取字（截图里糊掉的版本号、小字不猜）
2. 写口播稿（250–270 字，`rate: +22%` 时约 55 秒）
3. 复制模板、装依赖
4. 写 `content.json`（唯一要改的文件）
5. 配音 → 量真实时长 → 生成时间轴
6. 渲染 → 响度标准化 −16 LUFS
7. 抽帧自检
8. 交付成片 + 关键帧 + 连读口播稿

## 环境要求

| 依赖 | 说明 |
|---|---|
| Node ≥ 18 | 推荐 22 |
| ffmpeg / ffprobe | 在 PATH 里，母带与量时长要用 |
| 网络 | 配音走 Edge Read Aloud（`speech.platform.bing.com`），离线只能出无声版 |

首次 `npm run render` 会自动下载 Chrome Headless Shell（约 150 MB），之后可离线渲染。

## 安装

```bash
git clone https://github.com/11563123/harmony-weekly-video.git \
  ~/.workbuddy/skills/harmony-weekly-video
```

Windows 下即 `C:\Users\<你>\.workbuddy\skills\harmony-weekly-video`。重启客户端后技能生效。

## 使用

对 AI 直接说需求即可（技能描述含触发词：一周速览 / 周报视频 / 资讯短视频 / 做成视频）：

> 这周的图在 `D:\素材\12.20`，按鸿蒙周报那个风格做一期

或者点名调用 `/harmony-weekly-video`。

## 内容配置

`assets/template/src/content.json` 是整片唯一的数据源。八种场景类型任选组合：

| kind | 用途 |
|---|---|
| `hero` | 封面：两行主标题 + 副标 |
| `chapter` | 转场：01/02 + 章节名 + 斜向走马带 |
| `stats` | 数据：巨号数字 + 里程表滚动 + 关键词胶囊 |
| `product` | 产品：浅色卡 + 型号 + 场景标签 |
| `phases` | 流程：阶段卡（会前/会中/会后这类） |
| `cards` | 清单：2×2 应用卡 |
| `rows` | 清单：逐行条目（3–5 行） |
| `outro` | 结尾：总结 + NEXT 卡片 |

字段说明见 [`references/content-schema.md`](references/content-schema.md)。

```bash
cd assets/template
npm install
npm run tts      # 逐段配音 → public/voice/*.mp3
npm run audio    # 量时长 → src/audio.json（时间轴据此生成）
npm run build    # 渲染 + 母带 → out/video.mp4
```

## 目录结构

```
harmony-weekly-video/
├── SKILL.md                    # 工作流、硬性约束、常见坑
├── references/                 # 按需加载的文档
│   ├── content-schema.md       # 8 种场景的完整字段
│   ├── script-rules.md         # 字数/时长/结构模板
│   ├── motion-library.md       # 12+10 种动效与时间轴比例
│   ├── style-guide.md          # 色板/字号/安全区
│   └── pipeline.md             # 命令与排错
└── assets/template/            # Remotion 工程（可直接跑）
    ├── public/fonts/           # Noto Sans SC ×3（离线渲染必备）
    ├── src/content.json        # ← 唯一要改的文件
    ├── src/scenes/render.tsx   # 加强版动效渲染器
    ├── src/scenes/render-plain.tsx
    ├── src/components/textfx.tsx
    ├── src/components/extra.tsx
    └── scripts/                # tts.mjs / gen-audio.mjs / master.mjs
```

## 几个技术决定

**时间轴跟着音频走，不跟字数估算。** 先合成配音 → `ffprobe` 量真实时长 → 写 `audio.json` → 按帧数排 `Sequence`。画面内部的入场时点用**该场口播时长的比例**（如胶囊在 0.60 处），所以换文案不会错位。

**所有动效由 `useCurrentFrame()` 驱动。** 不用 CSS `animation`/`transition`（按真实时间走），不用 `Math.random()`（每帧不同会闪）。需要随机的地方用 `hash(frame)`。

**玻璃质感不靠 `backdrop-filter`。** headless Chrome 里它基本不生效，改用深色叠层 + 1px 亮边 + inset 高光 + 周期流光模拟，任何播放器里效果一致。

**手绘线条用 roughjs 固定 seed。** `rough-notation` 内部取 `Math.random()` 且依赖 CSS keyframe，逐帧渲染会闪烁，因此弃用。

**里程表数字每列独立滚到「目标 + 10」。** 直接按 `value / 10^place % 10` 计算会让高位停在 1.2 这种中间值，看起来是错位的。

## 分发

本仓库可以整目录克隆使用（约 25 MB，大头是中文字体）。**只复制 `SKILL.md` 不够** —— 模板、动效库、字体都在 `assets/`。

## 许可

- 代码：[MIT](LICENSE)
- 字体：Noto Sans SC，SIL OFL 1.1，见 [`assets/template/public/fonts/LICENSE-NOTO.txt`](assets/template/public/fonts/LICENSE-NOTO.txt)

仓库里的预览图与示例文案仅用于演示版式，内容来自公开的鸿蒙生态周报素材。
