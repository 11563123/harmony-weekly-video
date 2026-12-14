# content.json 结构

整片唯一的数据源。改这一个文件就能换内容，渲染代码不用动。

## 顶层

```json
{
  "brand": "Harmony OS Weekly",   // 页脚左、封面底纹
  "date": "12.07",                // 页脚右，品牌后面的日期
  "header": "鸿蒙生态一周速览",      // 内容页顶部页眉
  "voice": "zh-CN-YunxiNeural",   // 男声；备选 YunjianNeural 更沉稳，YunyangNeural 更播报
  "rate": "+22%",                 // 语速；+20%~+24% 是短视频资讯的舒适区
  "scenes": [ ... ]
}
```

## 场景通用字段

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | string | 唯一，`s01`…`s10`，音频文件名跟它走 |
| `vo` | string | 该屏的口播原文，TTS 直接念 |
| `lead` | number | 口播前的空帧（3–4），给文字入场留时间 |
| `tail` | number | 口播后的空帧（3–6；结尾页 20–24 给落版停顿） |
| `page` | string? | 页脚页码，如 `"01 / 06"`；不写则无 |
| `spec` | object | 画面数据，见下 |

## 八种 spec

### hero（封面）

```json
{ "kind": "hero", "kicker": "Harmony OS Weekly · 12.07",
  "lines": ["鸿蒙生态", "一周速览"], "sub": "一分钟讲完",
  "band": "Harmony OS Weekly" }
```

`lines[0]` 白色逐字翻转入场，`lines[1]` 蓝紫渐变扫光。`band` 是背景跑马灯底纹。

### chapter（转场）

```json
{ "kind": "chapter", "num": "01", "title": "本周要闻", "sub": "THIS WEEK",
  "accent": "blue", "marquee": "华为鸿蒙" }
```

`accent` 取 `blue` / `amber`，决定整屏色块与玻璃面板的冷暖。`marquee` 有值就铺斜向走马带（-14°），不写则退回单条底纹。`small` 可选，用于 AppGallery 这类英文副标。

### stats（数据）

```json
{ "kind": "stats", "kicker": "01 / 本周要闻",
  "primary": { "text": "1亿", "label": "鸿蒙终端设备", "circle": true },
  "secondary": { "to": 1200, "suffix": "+", "label": "金融行业头部应用（款）" },
  "chips": ["全场景", "AI", "安全"],
  "caption": "机构共创，服务融进系统级能力" }
```

`primary` 用逐字翻转（`circle: true` 加手绘圆圈），`secondary` 用里程表滚动。`secondary` 可省略。数字超过 3 位时字号自动降一档。

### product（产品卡）

```json
{ "kind": "product", "kicker": "02 / 鸿蒙电脑",
  "eyebrow": "首款鸿蒙小折叠电脑", "title": "MateBook Fold S",
  "tags": ["办公", "编程", "影音游戏"],
  "badge": "Live 小方屏 · 折叠深度定制", "visual": "fold" }
```

`visual: "fold"` 出折叠屏动画；不写则只有浅色卡片。`badge` 是卡片下方的琥珀胶囊，可省略。

### phases（阶段卡）

```json
{ "kind": "phases", "kicker": "03 / 应用更新", "title": "腾讯会议", "badge": "大版本更新",
  "chips": ["协作", "AI", "音视频"],
  "phases": ["会前", "会中", "会后"],
  "tags": ["录音", "AI 纪要", "降噪"],
  "caption": "全流程重打磨…" }
```

`phases` 会渲染成等宽的 01/02/03 卡片，底部进度条依次填充。2–4 张均可，超过 5 张会挤。

### cards（卡片栅格）

```json
{ "kind": "cards", "kicker": "编辑推荐 / 时下热门", "title": "冰雪那达慕",
  "stamp": "12.07 免票", "meta": "牙克石凤凰山", "band": "ICE FESTIVAL",
  "underline": true,
  "cards": [{ "name": "小卡健康", "desc": "吃 · 拍照算热量" }, ...],
  "caption": "四款 App，吃住行玩全包" }
```

`cards` 2 张排一行，3–4 张排 2×2。`stamp` 是印章式徽章，`underline` 在标题下加手绘线。

### rows（逐行清单）

```json
{ "kind": "rows", "kicker": "编辑推荐 / 值得一看", "title": "前海博物馆",
  "sub": "让 App 当你的逛馆搭子",
  "rows": [{ "left": "豆包", "right": "视频通话 · 随身讲解员" }, ...] }
```

`scramble: true` 时 `title` 用乱码解码入场、`sub` 用逐字翻转（适合"Token 见底？"这种设问）。左列固定 300px，右列超过 12 字会换行。

### outro（结尾）

```json
{ "kind": "outro", "lead": "设备破亿 · 应用上新",
  "lines": ["鸿蒙的关键词", "越来越具体"],
  "card": { "label": "NEXT", "text": "下周继续" } }
```

`lines[1]` 走渐变，`card` 是带进度条的落版卡片。

## 时间轴怎么来的

`lead + 口播帧数 + tail` 累加得出每场起止帧。口播帧数由 `npm run audio` 实测，不是估算——所以改完配音一定要重跑。

画面内部的入场时点按**该场口播时长的比例**分布（见 `motion-library.md` 的时点表），所以换文案不会错位。
