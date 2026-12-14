import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  staticFile,
  continueRender,
  delayRender,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import content from "../content.json";
import { V2 } from "../variant";
import { settle } from "./textfx";
import { ACCENT, C, FONT, H, PAD, SAFE, W } from "../theme";

let fontsLoaded = false;

export const useAppFonts = () => {
  const [handle] = useState(() => (fontsLoaded ? null : delayRender("fonts")));
  useEffect(() => {
    if (fontsLoaded) return;
    const defs = [
      { weight: "400", file: "NotoSansSC-Regular.otf" },
      { weight: "500", file: "NotoSansSC-Medium.otf" },
      { weight: "700", file: "NotoSansSC-Bold.otf" },
    ];
    Promise.all(
      defs.map((d) =>
        new FontFace("NotoSansSC", `url(${staticFile("fonts/" + d.file)})`, {
          weight: d.weight,
          style: "normal",
        })
          .load()
          .then((f) => document.fonts.add(f))
      )
    )
      .then(() => {
        fontsLoaded = true;
        if (handle !== null) continueRender(handle);
      })
      .catch(() => {
        fontsLoaded = true;
        if (handle !== null) continueRender(handle);
      });
  }, [handle]);
};

export const easeOut = (frame: number, start: number, dur: number) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

export const Glow: React.FC<{ a?: string; b?: string }> = ({ a = C.blue, b = C.violet }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 90) * 40;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: 1200,
          height: 1200,
          left: -320 + drift,
          top: -260,
          borderRadius: "50%",
          background: a,
          opacity: 0.16,
          filter: "blur(180px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1000,
          height: 1000,
          right: -380 - drift,
          bottom: -200,
          borderRadius: "50%",
          background: b,
          opacity: 0.14,
          filter: "blur(200px)",
        }}
      />
      <AbsoluteFill
        style={{ background: `radial-gradient(120% 80% at 50% 40%, transparent 30%, ${C.bg} 78%)` }}
      />
    </AbsoluteFill>
  );
};

export const Grain: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundImage: `url(${staticFile("noise.png")})`,
      backgroundRepeat: "repeat",
      opacity: 0.05,
      mixBlendMode: "overlay",
      pointerEvents: "none",
    }}
  />
);

export const Progress: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  const p = Math.min(1, frame / Math.max(1, total - 1));
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        height: 6,
        width: W * p,
        background: `linear-gradient(90deg, ${C.blue}, ${C.violet})`,
        opacity: 0.9,
      }}
    />
  );
};

export const Kicker: React.FC<{ text: string; start?: number; accent?: string }> = ({
  text,
  start = 0,
  accent = C.blue,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = interpolate(frame, [start, start + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ width: 4, height: 34, background: accent, transform: `scaleY(${s})`, transformOrigin: "top" }} />
      <div
        style={{
          fontFamily: FONT,
          fontSize: 30,
          fontWeight: 500,
          letterSpacing: "0.14em",
          color: C.sub,
          opacity: s,
          transform: `translateX(${interpolate(s, [0, 1], [-12, 0])}px)`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const Footer: React.FC<{ page?: string; start?: number }> = ({ page, start = 18 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [start, start + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: PAD,
        right: PAD,
        bottom: SAFE.bottom + 26,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        opacity: o,
      }}
    >
      <div style={{ fontFamily: FONT, fontSize: 22, letterSpacing: "0.18em", color: C.faint }}>
        {content.brand} · {content.date}
      </div>
      <div style={{ fontFamily: FONT, fontSize: 22, letterSpacing: "0.14em", color: C.faint }}>{page}</div>
    </div>
  );
};

export const TopHeader: React.FC<{ accent?: string; start?: number }> = ({ accent = C.blue, start = 0 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        top: 70,
        left: PAD,
        right: PAD,
        display: "flex",
        alignItems: "center",
        gap: 18,
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [-10, 0])}px)`,
      }}
    >
      <div style={{ width: 8, height: 40, background: accent, borderRadius: 4 }} />
      <div
        style={{
          fontFamily: FONT,
          fontSize: 42,
          fontWeight: 700,
          color: "rgba(245,247,250,0.94)",
          letterSpacing: "0.03em",
          lineHeight: 1.15,
        }}
      >
        {content.header}
      </div>
    </div>
  );
};

/** v2 入场：一条细线从左扫到右，作为每屏的专属过渡 */
const VHairline: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = settle(frame, fps, 0.36);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: SAFE.top - 2, height: 2, overflow: "hidden" }}>
      <div
        style={{
          height: 2,
          width: `${p * 100}%`,
          background: `linear-gradient(90deg, ${color}, ${color}00)`,
          opacity: 0.9,
        }}
      />
    </div>
  );
};

export const Scene: React.FC<{
  children: React.ReactNode;
  accent?: "blue" | "amber";
  page?: string;
  header?: boolean;
  justify?: "flex-start" | "center" | "space-between";
  decor?: React.ReactNode;
}> = ({ children, accent = "blue", page, header = false, justify = "center", decor }) => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Glow a={ACCENT[accent].main} b={accent === "amber" ? C.coral : C.violet} />
    {decor ?? null}
    <AbsoluteFill
      style={{ background: `linear-gradient(180deg, rgba(10,12,17,0) 50%, ${C.bg} 72%)` }}
    />
    {V2 ? <VHairline color={ACCENT[accent].main} /> : null}
    {header ? <TopHeader accent={ACCENT[accent].main} /> : null}
    <AbsoluteFill
      style={{
        padding: `${SAFE.top}px ${PAD}px ${SAFE.bottom}px`,
        display: "flex",
        flexDirection: "column",
        justifyContent: justify,
        fontFamily: FONT,
      }}
    >
      {children}
    </AbsoluteFill>
    {page ? <Footer page={page} /> : null}
  </AbsoluteFill>
);

export const Wipe: React.FC<{ grad: string; start?: number; dur?: number }> = ({ grad, start = 0, dur = 12 }) => {
  const frame = useCurrentFrame();
  const p = easeOut(frame, start, dur);
  return <AbsoluteFill style={{ background: grad, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }} />;
};

export const WIDTH = W;
export const HEIGHT = H;
