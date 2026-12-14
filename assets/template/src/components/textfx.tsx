import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import rough from "roughjs";
import gsap from "gsap";
import { C, FONT } from "../theme";
import { V2 } from "../variant";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const power3 = gsap.parseEase("power3.out") as (t: number) => number;
const power2 = gsap.parseEase("power2.inOut") as (t: number) => number;

export const easeOutCubic = (f: number, start: number, dur: number) =>
  interpolate(f, [start, start + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

export const easeInOut = (f: number, start: number, dur: number) =>
  interpolate(f, [start, start + dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });

/**
 * 无过冲落定：0→1，纯缓出，按秒定义时长（帧率无关）。
 * 替代 Remotion spring() 用于「入场/落定」——spring 会先冲过目标再回落，
 * 成片里表现为「进来之后抖了一下」。只有明确要「砸下来」才用 spring。
 */
export const settle = (localFrame: number, fps: number, durSec = 0.45) =>
  interpolate(localFrame, [0, durSec * fps], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const GRAD = `linear-gradient(100deg, ${C.blue} 0%, ${C.violet} 55%, ${C.blue} 100%)`;

/* ---------------------------------------------------------------- 逐字 3D 翻转 */
export const FlipIn: React.FC<{
  text: string;
  start?: number;
  size?: number;
  weight?: number;
  color?: string;
  gradient?: boolean;
  stagger?: number;
  axis?: "x" | "y";
  from?: number;
}> = ({
  text,
  start = 0,
  size = 96,
  weight = 700,
  color = C.ink,
  gradient = false,
  stagger = 1.6,
  axis = "x",
  from = -88,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chars = Array.from(text);
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        perspective: 900,
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        lineHeight: 1.16,
        letterSpacing: "-0.015em",
        color,
      }}
    >
      {chars.map((ch, i) => {
        const s = settle(frame - start - i * stagger, fps, 0.4);
        const rot = interpolate(s, [0, 1], [from, 0]);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              ...(V2
                ? {
                    clipPath: `inset(${(1 - s) * 100}% 0 0 0)`,
                    transform: `translateY(${(1 - s) * 18}px)`,
                  }
                : {
                    transformOrigin: axis === "x" ? "center bottom" : "left center",
                    transform: `rotate${axis.toUpperCase()}(${rot}deg)`,
                    opacity: interpolate(s, [0, 0.35], [0, 1], clamp),
                  }),
              ...(gradient
                ? {
                    backgroundImage: GRAD,
                    backgroundSize: "200% 100%",
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    color: "transparent",
                  }
                : {}),
            }}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        );
      })}
    </div>
  );
};

/* ---------------------------------------------------------------- 行级遮罩上浮 */
export const MaskLines: React.FC<{
  lines: string[];
  start?: number;
  size?: number;
  weight?: number;
  color?: string;
  stagger?: number;
  lineHeight?: number;
  skew?: number;
  gradients?: boolean[];
}> = ({
  lines,
  start = 0,
  size = 92,
  weight = 700,
  color = C.ink,
  stagger = 5,
  lineHeight = 1.14,
  skew = 7,
  gradients,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ fontFamily: FONT, fontSize: size, fontWeight: weight, lineHeight, color }}>
      {lines.map((ln, i) => {
        const s = settle(frame - start - i * stagger, fps, 0.5);
        const y = interpolate(s, [0, 1], [112, 0]);
        const sk = interpolate(s, [0, 1], [skew, 0]);
        return (
          <div
            key={i}
            style={{
              overflow: "hidden",
              paddingBottom: "0.1em",
              marginBottom: "-0.1em",
            }}
          >
            <div
              style={{
                transform: `translateY(${y}%) skewY(${sk}deg)`,
                opacity: interpolate(s, [0, 0.25], [0, 1], clamp),
                ...(gradients?.[i]
                  ? {
                      backgroundImage: GRAD,
                      backgroundSize: "200% 100%",
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      color: "transparent",
                    }
                  : {}),
              }}
            >
              {ln}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ---------------------------------------------------------------- 乱码解码 */
const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+<>/\\[]{}";
export const Scramble: React.FC<{
  text: string;
  start?: number;
  size?: number;
  weight?: number;
  color?: string;
  perChar?: number;
  tail?: number;
}> = ({ text, start = 0, size = 92, weight = 700, color = C.ink, perChar = 1.4, tail = 8 }) => {
  const frame = useCurrentFrame();
  const chars = Array.from(text);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        color,
        letterSpacing: "-0.01em",
        fontVariantNumeric: "tabular-nums",
        whiteSpace: "pre",
      }}
    >
      {chars.map((ch, i) => {
        const resolveAt = start + i * perChar + tail;
        const done = frame >= resolveAt;
        const g = GLYPHS[Math.floor(hash(i * 13.7 + Math.floor(frame / 2) * 7.3) * GLYPHS.length)];
        const isSpace = ch === " ";
        return (
          <span
            key={i}
            style={{
              opacity: frame < start + i * perChar ? 0 : 1,
              color: done ? color : C.blue,
              display: "inline-block",
            }}
          >
            {isSpace ? "\u00A0" : done ? ch : g}
          </span>
        );
      })}
    </div>
  );
};

/* ---------------------------------------------------------------- 数字滚动条 */
const DigitStrip: React.FC<{ pos: number; h: number; size: number; color: string }> = ({
  pos,
  h,
  size,
  color,
}) => (
  <div style={{ height: h, overflow: "hidden", width: size * 0.6, position: "relative" }}>
    <div
      style={{
        transform: `translateY(${-pos * h}px)`,
        fontFamily: FONT,
        fontSize: size,
        fontWeight: 700,
        lineHeight: `${h}px`,
        color,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(
        (d, i) => (
          <div key={i} style={{ textAlign: "center" }}>
            {d}
          </div>
        )
      )}
    </div>
  </div>
);

export const Odometer: React.FC<{
  to: number;
  start?: number;
  dur?: number;
  size?: number;
  color?: string;
  suffix?: string;
  suffixSize?: number;
}> = ({ to, start = 0, dur = 34, size = 160, color = C.ink, suffix, suffixSize }) => {
  const frame = useCurrentFrame();
  const digits = String(to).length;
  const h = size * 1.02;
  return (
    <div style={{ display: "flex", alignItems: "baseline", fontFamily: FONT }}>
      {Array.from({ length: digits }).map((_, k) => {
        const place = digits - 1 - k;
        const target = Math.floor(to / Math.pow(10, place)) % 10;
        const colStart = start + place * 2;
        const colDur = Math.max(16, dur - place * 3);
        const p = interpolate(frame, [colStart, colStart + colDur], [0, 1], {
          ...clamp,
          easing: power3,
        });
        const pos = (target + 10) * p;
        return <DigitStrip key={k} pos={pos} h={h} size={size} color={color} />;
      })}
      {suffix ? (
        <span
          style={{
            fontFamily: FONT,
            fontSize: suffixSize ?? size * 0.44,
            fontWeight: 700,
            color,
            marginLeft: 6,
            opacity: interpolate(frame, [start + 8, start + 18], [0, 1], clamp),
            transform: `translateY(${interpolate(frame, [start + 8, start + 22], [16, 0], clamp)}px)`,
          }}
        >
          {suffix}
        </span>
      ) : null}
    </div>
  );
};

/* ---------------------------------------------------------------- 渐变扫光 */
export const GradientSweep: React.FC<{
  text: string;
  start?: number;
  size?: number;
  weight?: number;
  loop?: boolean;
}> = ({ text, start = 0, size = 96, weight = 700, loop = true }) => {
  const frame = useCurrentFrame();
  const t = frame - start;
  const cycle = 70;
  const pos = loop ? (Math.max(0, t) % cycle) / cycle : interpolate(t, [0, 30], [0, 0.5], clamp);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        lineHeight: 1.16,
        letterSpacing: "-0.015em",
        backgroundImage: GRAD,
        backgroundSize: "220% 100%",
        backgroundPosition: `${interpolate(pos, [0, 1], [100, -100])}% 0`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
        color: "transparent",
        opacity: interpolate(t, [0, 8], [0, 1], clamp),
      }}
    >
      {text}
    </div>
  );
};

/* ---------------------------------------------------------------- 手绘标注 */
const RoughStroke: React.FC<{
  d: string;
  start?: number;
  dur?: number;
  color?: string;
  width?: number;
  seed?: number;
}> = ({ d, start = 0, dur = 16, color = C.amber, width = 6, seed = 7 }) => {
  const frame = useCurrentFrame();
  const p = easeOutCubic(frame, start, dur);
  return (
    <svg
      style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}
      width="100%"
      height="100%"
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
    </svg>
  );
};

export const RoughUnderline: React.FC<{
  width: number;
  start?: number;
  color?: string;
  thickness?: number;
  seed?: number;
  offsetY?: number;
}> = ({ width, start = 0, color = C.amber, thickness = 6, seed = 11, offsetY = 8 }) => {
  const d = React.useMemo(() => {
    const gen = rough.generator();
    const drawable = gen.line(0, offsetY, width, offsetY + 1, {
      roughness: 1.4,
      bowing: 1.6,
      strokeWidth: thickness,
      seed,
      disableMultiStroke: true,
    });
    return gen.toPaths(drawable).map((p) => p.d).join(" ");
  }, [width, thickness, seed, offsetY]);
  return (
    <div style={{ position: "relative", width, height: thickness * 4 }}>
      <RoughStroke d={d} start={start} color={color} width={thickness} />
    </div>
  );
};

export const RoughCircle: React.FC<{
  w: number;
  h: number;
  start?: number;
  color?: string;
  thickness?: number;
  seed?: number;
  dur?: number;
}> = ({ w, h, start = 0, color = C.amber, thickness = 5, seed = 23, dur = 18 }) => {
  const cw = w * 1.12;
  const chh = h * 1.2;
  const d = React.useMemo(() => {
    const gen = rough.generator();
    const drawable = gen.ellipse(cw / 2, chh / 2, w, h, {
      roughness: 1.6,
      bowing: 1.2,
      strokeWidth: thickness,
      seed,
      disableMultiStroke: false,
      preserveVertices: false,
    });
    return gen.toPaths(drawable).map((p) => p.d).join(" ");
  }, [w, h, cw, chh, thickness, seed]);
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: cw,
        height: chh,
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
      }}
    >
      <RoughStroke d={d} start={start} dur={dur} color={color} width={thickness} />
    </div>
  );
};

/* ---------------------------------------------------------------- 模糊聚焦 */
export const BlurFocus: React.FC<{
  text: string;
  start?: number;
  size?: number;
  color?: string;
  weight?: number;
  stagger?: number;
}> = ({ text, start = 0, size = 44, color = C.sub, weight = 500, stagger = 1 }) => {
  const frame = useCurrentFrame();
  const chars = Array.from(text);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", fontFamily: FONT, fontSize: size, fontWeight: weight, color }}>
      {chars.map((ch, i) => {
        const p = easeOutCubic(frame, start + i * stagger, 12);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: p,
              filter: `blur(${interpolate(p, [0, 1], [10, 0])}px)`,
              transform: `scale(${interpolate(p, [0, 1], [1.12, 1])})`,
            }}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        );
      })}
    </div>
  );
};

/* ---------------------------------------------------------------- 弹性胶囊 */
export const ElasticChip: React.FC<{
  label: string;
  start?: number;
  accent?: string;
  size?: number;
  filled?: boolean;
}> = ({ label, start = 0, accent = C.blue, size = 34, filled = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - start, fps, config: { damping: 9, stiffness: 200, mass: 0.55 } });
  if (V2) {
    const out = interpolate(frame, [start, start + 9], [0, 1], clamp);
    const fill = interpolate(frame, [start + 5, start + 19], [0, 1], clamp);
    return (
      <div
        style={{
          display: "flex",
          alignItems: "stretch",
          borderRadius: 8,
          border: `1px solid ${accent}`,
          background: `rgba(255,255,255,${0.055 * fill})`,
          overflow: "hidden",
          opacity: out,
          transform: `translateY(${(1 - out) * 10}px)`,
        }}
      >
        <div style={{ width: 4, background: accent, opacity: fill }} />
        <div
          style={{
            padding: "9px 18px",
            fontFamily: FONT,
            fontSize: size,
            fontWeight: 700,
            letterSpacing: "0.02em",
            color: fill > 0.55 ? C.ink : accent,
          }}
        >
          {label}
        </div>
      </div>
    );
  }
  return (
    <div
      style={{
        display: "inline-block",
        padding: "15px 30px",
        borderRadius: 999,
        background: filled ? `${accent}22` : "#131926",
        border: `1px solid ${filled ? `${accent}88` : "#2B3A55"}`,
        fontFamily: FONT,
        fontSize: size,
        fontWeight: 500,
        color: filled ? accent : C.ink,
        transform: `scale(${interpolate(s, [0, 1], [0.4, 1])}) rotate(${interpolate(s, [0, 1], [-6, 0])}deg)`,
        opacity: Math.min(1, s * 2.2),
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </div>
  );
};

/* ---------------------------------------------------------------- 横向跑马灯 */
export const KineticBand: React.FC<{
  text: string;
  size?: number;
  speed?: number;
  opacity?: number;
  color?: string;
  reverse?: boolean;
}> = ({ text, size = 130, speed = 1.4, opacity = 0.05, color = C.ink, reverse = false }) => {
  const frame = useCurrentFrame();
  const unit = `${text}　·　`;
  const repeated = unit.repeat(6);
  const shift = (frame * speed) % (size * unit.length * 0.55);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        overflow: "hidden",
        opacity,
        whiteSpace: "nowrap",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          transform: `translateX(${reverse ? shift : -shift}px)`,
          fontFamily: FONT,
          fontSize: size,
          fontWeight: 700,
          color,
          letterSpacing: "0.02em",
        }}
      >
        {repeated}
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- 故障切片 */
export const GlitchText: React.FC<{
  text: string;
  start?: number;
  size?: number;
  color?: string;
  weight?: number;
  dur?: number;
}> = ({ text, start = 0, size = 300, color = C.ink, weight = 700, dur = 10 }) => {
  const frame = useCurrentFrame();
  const t = frame - start;
  const active = t >= 0 && t < dur;
  const amp = active ? interpolate(t, [0, dur], [22, 0]) : 0;
  const slices = active ? [0, 1, 2] : [];
  return (
    <div style={{ position: "relative", fontFamily: FONT, fontSize: size, fontWeight: weight, lineHeight: 0.9, color }}>
      <div style={{ opacity: 1 }}>{text}</div>
      {slices.map((s) => {
        const dir = s % 2 === 0 ? 1 : -1;
        const off = Math.sin((t + s * 7) * 1.7) * amp * dir;
        return (
          <div
            key={s}
            style={{
              position: "absolute",
              inset: 0,
              clipPath: `inset(${s * 33}% 0 ${66 - s * 33}% 0)`,
              transform: `translateX(${off}px)`,
              opacity: 0.85,
              color: s === 1 ? C.blue : C.violet,
              mixBlendMode: "screen",
            }}
          >
            {text}
          </div>
        );
      })}
    </div>
  );
};

/* ---------------------------------------------------------------- 行项目 */
export const SlideRow: React.FC<{
  left: string;
  right: string;
  start?: number;
  accent?: string;
  mono?: boolean;
  index?: number;
}> = ({ left, right, start = 0, accent = C.amber, mono = false, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - start, fps, config: { damping: 200, stiffness: 120 } });
  const lineW = easeOutCubic(frame, start + 6, 14);
  if (V2) {
    return (
      <div style={{ position: "relative", padding: "30px 0 28px" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 20, opacity: s, transform: `translateY(${(1 - s) * 14}px)` }}>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: accent,
              width: 44,
              flexShrink: 0,
            }}
          >
            {String((index ?? 0) + 1).padStart(2, "0")}
          </div>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 44,
              fontWeight: 800,
              color: C.ink,
              width: 306,
              flexShrink: 0,
              letterSpacing: "-0.01em",
            }}
          >
            {left}
          </div>
          <div style={{ fontFamily: FONT, fontSize: 34, fontWeight: 400, color: C.sub, letterSpacing: "0.01em" }}>
            {right}
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            height: 1,
            width: `${lineW * 100}%`,
            background: C.line,
          }}
        />
      </div>
    );
  }
  return (
    <div style={{ position: "relative", padding: "24px 0" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          opacity: s,
          transform: `translateX(${interpolate(s, [0, 1], [70, 0])}px)`,
        }}
      >
        <div style={{ width: 6, height: 44, background: accent, borderRadius: 3, flexShrink: 0 }} />
        <div
          style={{
            fontFamily: FONT,
            fontSize: 46,
            fontWeight: 700,
            color: C.ink,
            width: 300,
            flexShrink: 0,
            letterSpacing: mono ? "0.02em" : "-0.01em",
          }}
        >
          {left}
        </div>
        <div style={{ fontFamily: FONT, fontSize: 36, fontWeight: 400, color: C.sub }}>{right}</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          height: 1,
          width: `${lineW * 100}%`,
          background: C.line,
        }}
      />
    </div>
  );
};

/* ---------------------------------------------------------------- 走马带墙 */
export type BandRow = {
  top: number;
  size: number;
  opacity: number;
  speed: number;
  reverse?: boolean;
};

export const MarqueeWall: React.FC<{
  text: string;
  rows: BandRow[];
  start?: number;
  tint?: string;
  rotate?: number;
  width?: number;
  height?: number;
}> = ({ text, rows, start = 4, tint = "8,10,16", rotate = 0, width = 1080, height = 1920 }) => {
  const frame = useCurrentFrame();
  const unit = `${text}　·　`;
  const reveal = interpolate(frame, [start, start + 12], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none", opacity: reveal }}>
      <div
        style={{
          position: "absolute",
          left: (1080 - width) / 2,
          top: (1920 - height) / 2,
          width,
          height,
          transform: `rotate(${rotate}deg)`,
          transformOrigin: "50% 50%",
        }}
      >
        {rows.map((r, i) => {
        const shift = frame * r.speed * (r.reverse ? 1 : -1);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: r.top,
              left: 0,
              right: 0,
              height: r.size * 1.32,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                left: -300,
                transform: `translateX(${shift}px)`,
                whiteSpace: "nowrap",
                fontFamily: FONT,
                fontSize: r.size,
                fontWeight: 700,
                lineHeight: `${r.size * 1.32}px`,
                color: `rgba(${tint},${r.opacity})`,
                letterSpacing: "0.04em",
              }}
            >
              {unit.repeat(10)}
            </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
