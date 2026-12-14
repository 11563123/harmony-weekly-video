# 动效库与时间轴

所有动效都在 `src/components/textfx.tsx`，全部由 `useCurrentFrame()` 驱动，**确定性渲染**，同一帧永远同一结果。

## 组件清单

| 组件 | 效果 | 关键参数 |
|---|---|---|
| `FlipIn` | 逐字绕 X 轴 3D 翻转 | `stagger` 每字间隔帧（1.2–3.2）、`from` 起始角度（-70~-92） |
| `MaskLines` | 行级遮罩上浮 + 轻微斜切 | `stagger` 行间隔、`gradients` 指定某行走渐变 |
| `Scramble` | 乱码解码，蓝色字符逐位定型 | `perChar` 每字耗时、`tail` 收尾帧 |
| `Odometer` | 数字像里程表纵向滚动 | `dur` 滚动帧数；每列独立滚到 `目标+10` 保证落定对齐 |
| `GradientSweep` | 蓝紫渐变在文字上横向流动 | 循环周期 70 帧 |
| `RoughCircle` | 手绘圆圈一笔圈住 | `w`/`h` 要比文字块大 10%~15% |
| `RoughUnderline` | 手绘马克笔划线 | `width` 取字数 × 92；`thickness` 5–7 |
| `BlurFocus` | 模糊 → 清晰聚焦 | `stagger` 0.6–0.8 |
| `ElasticChip` | 弹性胶囊，带旋转回正 | `filled` 走强调色描边 |
| `KineticBand` | 横向跑马灯底纹 | `opacity` 0.035–0.045 |
| `MarqueeWall` | 斜向走马带墙 | `rotate: -14`、画布 2400×3000、16 行 |
| `GlitchText` | 故障切片抖动 | `dur` 10–12，只在窗口内渲染切片 |
| `SlideRow` | 列表行滑入 + 底线生长 | 行间距按场景时长均分 |

## 加强版专属动效（src/components/extra.tsx）

| 组件 | 效果 | 参数 |
|---|---|---|
| `StrokeFill` | 逐字描边出现 → 光从左扫过填充 | `perChar` 每字间隔、`strokeWidth` 1.2–1.6 |
| `CharBounce` | 逐字从上方旋转落下带弹性 | `stagger`、`gradient` |
| `HighlightBar` | 荧光笔式高亮条刷过标题下半部 | `width` ≈ 字数×字号×0.94，`top` ≈ 字号×0.52 |
| `PulseRing` | 数字周围向外扩散的脉冲环 | `size` 250–300，`count` 2，别超过 420 否则像雷达 |
| `KineticGrid` | 缓慢滚动的背景网格 | `opacity` 0.06–0.08，带径向遮罩淡出边缘 |
| `ScanBeam` | 斜向扫描光带自上而下循环 | `strength` 0.10–0.14 |
| `CornerFrame` | 四角取景框 | 进场 20 帧展开 |
| `CardSheen` | 卡片内斜向流光扫过 | `start` 比卡片入场晚 16 帧 |
| `FlashIn` | 场景首 3 帧闪白 | 转场页用 0.6–0.7 强度 |
| `OrbitDots` | 环绕光点 | 封面用，`radius` 300 |

用法：`<Scene decor={<RichDecor />}>` 自动挂网格+扫描带+角框；转场页（不走 Scene）单独插 `<FlashIn />`。

**注意**：转场页已经有斜向走马带，不要再叠 `KineticGrid`——两套线条会打架。

## 场景内时点表（占该场口播时长的比例）

改文案后这些比例不变，所以换内容不会错位。

| 场景 | 入场顺序（比例） |
|---|---|
| hero | kicker .02 → 主标 .08 → 渐变标 .23 → 副标 .46 → 横线 .55 |
| chapter | 擦除 0 → 数字 .09 → 副标 .12 → 标题 .15 → 英文 .25 → 短线 .28 |
| stats | 主数字 .04 → 圆圈 .12 → 分隔线 .05 → 滚动数字 .15 → 胶囊 .60 → 说明 .72 |
| product | 卡片 .07 → 标题 .10 → 徽章 .39 → 场景标签 .70 |
| phases | 标题 .03 → 徽章 .07 → 胶囊 .32 → 阶段卡 .59（每张 +8 帧）→ 标签 .75 → 说明 .86 |
| cards | 标题 .03 → 印章 .08 → 地名 .14 → 手绘线 .15 → 卡片 .35（每张 +18 帧）→ 说明 .85 |
| rows | 标题 .03 → 副标 .14 → 胶囊 .20 → 行 .26/.53/.80 → 说明 .90 |
| outro | 引言 .01 → 两行 .31 → NEXT 卡 .61 |

## 调节奏的三把钥匙

1. **整体太快**：加大 `lead`（口播前空帧）或 `tail`（留白），不改文案
2. **单屏元素出场太挤**：把上面表里的比例往后挪 0.05，元素之间就松开了
3. **想让某个元素更抢戏**：加大它的 `stagger`（更慢更重）或换成 `FlipIn` 的三维翻转

## 不要做的事

- 不要用 CSS `animation` / `transition`：它们按真实时间走，逐帧渲染会乱
- 不要用 `Math.random()` 做视觉：每帧结果不同，会闪烁（需要随机就用 `hash(frame)`）
- 不要依赖 `backdrop-filter` 做毛玻璃：headless 环境基本不生效
