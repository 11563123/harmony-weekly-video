# 竖屏资讯短视频模板

只需改 `src/content.json`，其余不要动。

```bash
npm install
npm run tts      # 合成配音
npm run audio    # 量时长，生成 src/audio.json
npm run render   # 出片
npm run master   # 响度标准化
```

目录：

- `src/content.json` —— 全部文案与画面数据（**唯一要改的文件**）
- `src/scenes/render.tsx` —— 八种场景的渲染实现
- `src/components/textfx.tsx` —— 动效库
- `src/components/anim.tsx` —— 背景、页眉、页脚、进度条
- `src/timeline.ts` —— 按音频真实时长排时间轴
- `scripts/*.mjs` —— 配音、量长、母带
- `public/fonts/` —— 中文字体（离线可用）

`src/audio.json` 是 `npm run audio` 生成的，模板里带了一份示例值，方便直接 `npm run studio` 预览。
