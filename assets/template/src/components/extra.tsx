import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const easeC = (f: number, s: number, d: number) =>
  interpolate(f, [s, s + d], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });

/* ------------------------------------------------ 动态网格背景 */
export const KineticGrid: React.FC<{ opacity?: number; tint?: string; mask?: string }> = ({
  opacity = 0.07,
  tint = "255,255,255",
  mask = "radial-gradient(120% 85% at 50% 42%, black 25%, transparent 72%)",
}) => {
  const frame = useCurrentFrame();
  const y = (frame * 0.45) % 96;
  const x = (frame * 0.16) % 96;
  const line = `rgba(${tint},0.85)`;
  return (
    <AbsoluteFill
      style={{
        opacity,
        backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`,
        backgroundSize: "96px 96px, 96px 96px",
        backgroundPosition: `${x}px ${y}px, ${x}px ${y}px`,
        maskImage: mask,
        WebkitMaskImage: mask,
        pointerEvents: "none",
      }}
    />
  );
};

/* ------------------------------------------------ 斜向扫描光带 */
export const ScanBeam: React.FC<{ speed?: number; tint?: string; strength?: number }> = ({
  speed = 6.5,
  tint = "140,190,255",
  strength = 0.12,
}) => {
  const frame = useCurrentFrame();
  const top = -420 + ((frame * speed) % 2800);
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: -260,
          right: -260,
          top,
          height: 360,
          background: `linear-gradient(180deg, rgba(${tint},0) 0%, rgba(${tint},${strength}) 48%, rgba(${tint},0) 100%)`,
          transform: "rotate(-9deg)",
        }}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------ 四角取景框 */
export const CornerFrame: React.FC<{ inset?: number; len?: number; color?: string }> = ({
  inset = 62,
  len = 52,
  color = "rgba(255,255,255,0.20)",
}) => {
  const frame = useCurrentFrame();
  const p = easeC(frame, 0, 20);
  const L = len * p;
  const corners = [
    { top: inset, left: inset, h: 1, v: 1 },
    { top: inset, right: inset, h: 1, v: -1 },
    { bottom: inset, left: inset, h: -1, v: 1 },
    { bottom: inset, right: inset, h: -1, v: -1 },
  ];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {corners.map((c, i) => (
        <React.Fragment key={i}>
          <div
            style={{
              position: "absolute",
              ...(c.top !== undefined ? { top: c.top } : { bottom: c.bottom }),
              ...(c.left !== undefined ? { left: c.left } : { right: c.right }),
              width: L,
              height: 2,
              background: color,
            }}
          />
          <div
            style={{
              position: "absolute",
              ...(c.top !== undefined ? { top: c.top } : { bottom: c.bottom }),
              ...(c.left !== undefined ? { left: c.left } : { right: c.right }),
              width: 2,
              height: L,
              background: color,
            }}
          />
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------ 场景装饰集合 */
export const RichDecor: React.FC<{ tint?: string }> = ({ tint = "140,190,255" }) => (
  <>
    <KineticGrid />
    <ScanBeam tint={tint} />
    <CornerFrame />
  </>
);

/* ------------------------------------------------ 描边光扫字 */
export const StrokeFill: React.FC<{
  text: string;
  start?: number;
  size?: number;
  weight?: number;
  color?: string;
  perChar?: number;
  strokeWidth?: number;
}> = ({ text, start = 0, size = 96, weight = 700, color = C.ink, perChar = 1.4, strokeWidth = 1.4 }) => {
  const frame = useCurrentFrame();
  const chars = Array.from(text);
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        lineHeight: 1.16,
        letterSpacing: "0.035em",
      }}
    >
      {chars.map((ch, i) => {
        const t0 = start + i * perChar;
        const appear = easeC(frame, t0, 8);
        const fill = interpolate(frame, [t0 + 4, t0 + 26], [0, 1], clamp);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: appear,
              transform: `translateY(${interpolate(appear, [0, 1], [14, 0])}px)`,
              WebkitTextStroke: `${strokeWidth}px ${color}`,
              backgroundImage: `linear-gradient(100deg, ${color} 0%, ${color} ${fill * 100}%, transparent ${
                fill * 100
              }%, transparent 100%)`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              WebkitTextFillColor: "transparent",
              color: "transparent",
            }}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------ 逐字落弹 */
export const CharBounce: React.FC<{
  text: string;
  start?: number;
  size?: number;
  weight?: number;
  color?: string;
  stagger?: number;
  gradient?: boolean;
}> = ({ text, start = 0, size = 96, weight = 700, color = C.ink, stagger = 1.6, gradient = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chars = Array.from(text);
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        lineHeight: 1.2,
        letterSpacing: "-0.015em",
        perspective: 800,
      }}
    >
      {chars.map((ch, i) => {
        const s = spring({
          frame: frame - start - i * stagger,
          fps,
          config: { damping: 8.5, stiffness: 175, mass: 0.55 },
        });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              transformOrigin: "center bottom",
              transform: `translateY(${interpolate(s, [0, 1], [-72, 0])}px) rotate(${interpolate(
                s,
                [0, 1],
                [i % 2 === 0 ? 14 : -14, 0]
              )}deg) scale(${interpolate(s, [0, 1], [0.62, 1])})`,
              opacity: Math.min(1, s * 1.8),
              ...(gradient
                ? {
                    backgroundImage: `linear-gradient(100deg, ${C.blue}, ${C.violet})`,
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    color: "transparent",
                  }
                : { color }),
            }}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------ 高亮刷过 */
export const HighlightBar: React.FC<{
  width: number;
  height: number;
  start: number;
  color?: string;
  top?: number;
  opacity?: number;
}> = ({ width, height, start, color = C.blue, top = 0, opacity = 0.26 }) => {
  const frame = useCurrentFrame();
  const p = easeC(frame, start, 15);
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: -8,
        top,
        width: width * p,
        height,
        background: color,
        opacity,
        borderRadius: 3,
        pointerEvents: "none",
      }}
    />
  );
};

/* ------------------------------------------------ 脉冲环 */
export const PulseRing: React.FC<{
  size: number;
  start: number;
  color?: string;
  count?: number;
  period?: number;
}> = ({ size, start, color = C.blue, count = 3, period = 54 }) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;
  return (
    <div style={{ position: "absolute", left: "50%", top: "50%", pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const t = (((frame - start - (i * period) / count) % period) + period) % period / period;
        const sc = 0.55 + t * 1.5;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: -size / 2,
              top: -size / 2,
              width: size,
              height: size,
              borderRadius: "50%",
              border: `2px solid ${color}`,
              opacity: (1 - t) * 0.30,
              transform: `scale(${sc})`,
            }}
          />
        );
      })}
    </div>
  );
};

/* ------------------------------------------------ 卡片流光 */
export const CardSheen: React.FC<{ start: number; duration?: number; width?: number }> = ({
  start,
  duration = 34,
  width = 60,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + duration], [-40, 130], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top: -40,
        bottom: -40,
        left: `${p}%`,
        width: `${width}%`,
        background:
          "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.16) 50%, rgba(255,255,255,0) 100%)",
        transform: "skewX(-16deg)",
        pointerEvents: "none",
      }}
    />
  );
};

/* ------------------------------------------------ 闪白 */
export const FlashIn: React.FC<{ strength?: number }> = ({ strength = 0.85 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 4], [strength, 0], clamp);
  if (o <= 0.002) return null;
  return <AbsoluteFill style={{ background: "#FFFFFF", opacity: o, pointerEvents: "none" }} />;
};

/* ------------------------------------------------ 环绕光点 */
export const OrbitDots: React.FC<{ radius?: number; count?: number; start?: number; color?: string }> = ({
  radius = 240,
  count = 3,
  start = 0,
  color = C.violet,
}) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;
  const base = (frame - start) * 0.9;
  return (
    <div style={{ position: "absolute", left: "50%", top: "50%", pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const a = ((base + (360 / count) * i) * Math.PI) / 180;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: Math.cos(a) * radius,
              top: Math.sin(a) * radius * 0.55,
              width: 10,
              height: 10,
              borderRadius: 5,
              background: color,
              opacity: 0.55,
              boxShadow: `0 0 18px ${color}`,
            }}
          />
        );
      })}
    </div>
  );
};
