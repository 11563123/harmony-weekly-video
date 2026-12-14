import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import content from "../content.json";
import { ACCENT, C, FONT, PAD, SAFE } from "../theme";
import { Kicker, Scene, Wipe, easeOut } from "../components/anim";
import { settle } from "../components/textfx";
import { Decor, VChapter } from "../components/v2";
import { V2 } from "../variant";
import {
  CardSheen,
  CharBounce,
  FlashIn,
  HighlightBar,
  KineticGrid,
  OrbitDots,
  PulseRing,
  ScanBeam,
  StrokeFill,
} from "../components/extra";
import type { BandRow } from "../components/textfx";
import {
  BlurFocus,
  ElasticChip,
  FlipIn,
  GlitchText,
  GradientSweep,
  KineticBand,
  MarqueeWall,
  MaskLines,
  Odometer,
  RoughCircle,
  RoughUnderline,
  Scramble,
  SlideRow,
} from "../components/textfx";
import type { CardsSpec, ChapterSpec, HeroSpec, OutroSpec, PhasesSpec, ProductSpec, RowsSpec, SceneData, SceneSpec, StatsSpec } from "../spec";

type At = (p: number) => number;

const brand = content.brand;

/* ============================================================ 开场 */
const HeroScene: React.FC<{ spec: HeroSpec; at: At }> = ({ spec, at }) => {
  const frame = useCurrentFrame();
  const lineW = easeOut(frame, at(0.55), 22);
  return (
    <Scene accent="blue" justify="center" decor={<Decor />}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 210 }}>
        <KineticBand text={spec.band ?? brand} size={132} opacity={V2 ? 0.026 : 0.045} speed={1.1} />
      </div>
      <OrbitDots radius={300} count={3} start={at(0.1)} color={C.violet} />
      <div style={{ paddingLeft: 8 }}>
        <Kicker text={spec.kicker} start={at(0.02)} />
        <div style={{ height: 48 }} />
        <StrokeFill text={spec.lines[0]} start={at(0.08)} size={122} perChar={2.2} />
        <CharBounce text={spec.lines[1]} start={at(0.24)} size={122} gradient stagger={2.4} />
        <div style={{ height: 44 }} />
        <BlurFocus text={spec.sub} start={at(0.46)} size={46} color={C.sub} />
        <div style={{ height: V2 ? 46 : 62 }} />
        {V2 ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 296 * lineW, height: 3, background: C.blue }} />
            <div style={{ width: 62 * lineW, height: 3, background: "rgba(255,255,255,0.42)" }} />
            <div style={{ width: 16 * lineW, height: 3, background: "rgba(255,255,255,0.22)" }} />
          </div>
        ) : (
          <div
            style={{
              height: 2,
              width: 440 * lineW,
              background: `linear-gradient(90deg, ${C.blue}, ${C.violet}, transparent)`,
            }}
          />
        )}
      </div>
    </Scene>
  );
};

/* ============================================================ 章节转场 */
export const chapterRows = (band: string): BandRow[] =>
  [120, 210, 140, 240, 125, 195, 155, 225, 130, 205, 165, 235, 120, 215, 145, 230].map((size, i) => ({
    top: i * 190 - 20,
    size,
    opacity: i % 2 === 0 ? 0.11 : 0.062,
    speed: 0.7 + (i % 5) * 0.18,
    reverse: i % 2 === 1,
  }));

const ChapterScene: React.FC<{ spec: ChapterSpec; at: At }> = ({ spec, at }) => {
  if (V2) return <VChapter spec={spec} at={at} />;
  const frame = useCurrentFrame();
  const band = interpolate(frame, [0, 30], [0, 1]);
  const sweep = (frame % 84) / 84;
  const glass = easeOut(frame, at(0.05), 16);
  const accent = ACCENT[spec.accent];
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Wipe grad={accent.grad} start={0} dur={10} />
      <FlashIn strength={0.65} />
      {spec.marquee ? (
        <MarqueeWall text={spec.marquee} rows={chapterRows(spec.marquee)} start={4} rotate={-14} width={2400} height={3000} />
      ) : (
        <div style={{ position: "absolute", top: 300, left: 0, right: 0, opacity: 0.07 }}>
          <KineticBand text={spec.title} size={150} opacity={1} speed={2.2} color="#FFFFFF" />
        </div>
      )}
      <div style={{ position: "absolute", left: PAD - 10, bottom: SAFE.bottom + 180 }}>
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 32,
            padding: "34px 46px 32px 38px",
            background: "linear-gradient(135deg, rgba(12,14,20,0.40) 0%, rgba(12,14,20,0.22) 100%)",
            border: "1px solid rgba(255,255,255,0.24)",
            backdropFilter: "blur(22px) saturate(140%)",
            WebkitBackdropFilter: "blur(22px) saturate(140%)",
            boxShadow:
              "0 26px 80px rgba(8,10,16,0.32), inset 0 1px 0 rgba(255,255,255,0.30), inset 0 -1px 0 rgba(255,255,255,0.08)",
            opacity: glass,
            transform: `translateY(${interpolate(glass, [0, 1], [44, 0])}px)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -70,
              bottom: -70,
              width: "42%",
              left: `${-60 + sweep * 180}%`,
              background:
                "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.32) 50%, rgba(255,255,255,0) 100%)",
              transform: "skewX(-16deg)",
              pointerEvents: "none",
            }}
          />
          <div style={{ position: "relative" }}>
            <div style={{ position: "relative", display: "inline-block" }}>
              <GlitchText text={spec.num} start={at(0.09)} size={224} color="rgba(255,255,255,0.46)" dur={12} />
              <PulseRing size={300} start={at(0.14)} color="rgba(255,255,255,0.45)" count={2} period={62} />
            </div>
            <div style={{ height: 8 }} />
            {spec.small ? (
              <div
                style={{
                  fontFamily: FONT,
                  fontSize: 50,
                  fontWeight: 500,
                  color: "rgba(255,255,255,0.95)",
                  letterSpacing: "0.02em",
                  marginBottom: 4,
                  opacity: interpolate(frame, [at(0.12), at(0.12) + 12], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                  transform: `translateY(${interpolate(frame, [at(0.12), at(0.12) + 16], [26, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })}px)`,
                }}
              >
                {spec.small}
              </div>
            ) : null}
            <div style={{ textShadow: "0 6px 26px rgba(10,12,17,0.28)" }}>
              <MaskLines lines={[spec.title]} start={at(0.15)} size={98} color="#FFFFFF" stagger={0} />
            </div>
            <div style={{ height: 18 }} />
            <div
              style={{
                fontFamily: FONT,
                fontSize: 30,
                fontWeight: 500,
                color: "rgba(255,255,255,0.82)",
                letterSpacing: `${interpolate(band, [0, 1], [0.42, 0.18])}em`,
                opacity: interpolate(frame, [at(0.25), at(0.25) + 10], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              {spec.sub}
            </div>
            <div
              style={{
                marginTop: 22,
                height: 3,
                width: 180 * easeOut(frame, at(0.28), 22),
                background: "#FFFFFF",
              }}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================ 数据 */
const StatsScene: React.FC<{ spec: StatsSpec; at: At; page?: string }> = ({ spec, at, page }) => {
  const frame = useCurrentFrame();
  return (
    <Scene page={page} header decor={<Decor />}>
      <Kicker text={spec.kicker} start={at(0.02)} />
      <div style={{ marginTop: 44 }}>
        <div style={{ position: "relative", display: "inline-block" }}>
          {V2 ? (
            <div style={{ position: "absolute", right: -74, top: 12, display: "flex", flexDirection: "column", gap: 13 }}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div
                  key={i}
                  style={{ width: i % 3 === 0 ? 30 : 15, height: 2, background: "rgba(255,255,255,0.28)" }}
                />
              ))}
            </div>
          ) : (
            <PulseRing size={250} start={at(0.1)} color={C.blue} count={2} period={56} />
          )}
          <CharBounce
            text={spec.primary.text}
            start={at(0.04)}
            size={spec.primary.text.length > 2 ? 170 : 216}
            stagger={3.2}
          />
          {spec.primary.circle ? (
            <RoughCircle w={498} h={296} start={at(0.12)} color={C.violet} thickness={5} seed={31} />
          ) : null}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: V2 ? 22 : 14 }}>
          {V2 ? <div style={{ width: 34, height: 3, background: C.blue, flexShrink: 0 }} /> : null}
          <div style={{ fontFamily: FONT, fontSize: 34, color: C.sub }}>{spec.primary.label}</div>
        </div>

        {spec.secondary ? (
          <>
            <div
              style={{
                height: 2,
                background: C.line,
                margin: "34px 0 30px",
                width: (V2 ? 150 : 904) * easeOut(frame, at(0.05), 24),
              }}
            />
            <Odometer to={spec.secondary.to} start={at(0.15)} dur={30} size={132} color={C.blue} suffix={spec.secondary.suffix} suffixSize={62} />
            <div style={{ fontFamily: FONT, fontSize: 34, color: C.sub, marginTop: 10 }}>{spec.secondary.label}</div>
          </>
        ) : null}

        {spec.chips?.length ? (
          <div style={{ display: "flex", gap: 14, marginTop: 38 }}>
            {spec.chips.map((c, i) => (
              <ElasticChip key={c} label={c} start={at(0.6) + i * 6} />
            ))}
          </div>
        ) : null}
        {spec.caption ? (
          <div style={{ marginTop: 26 }}>
            <BlurFocus text={spec.caption} start={at(0.72)} size={30} color={C.dim} stagger={0.6} />
          </div>
        ) : null}
      </div>
    </Scene>
  );
};

/* ============================================================ 产品 */
const FoldStage: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = settle(frame - start, fps, 0.55);
  const rot = interpolate(s, [0, 1], [-96, 0]);
  const glow = interpolate(s, [0, 1], [0, 1]);
  const sweep = interpolate(frame, [start + 32, start + 66], [-30, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ display: "flex", justifyContent: "center", perspective: 1900, height: 262, marginBottom: 44 }}>
      <div
        style={{
          width: 394,
          height: 254,
          borderRadius: "18px 0 0 18px",
          background: "linear-gradient(160deg,#2B3648,#1A2130)",
          border: "1px solid #46536E",
          borderRight: "none",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(105deg, transparent ${sweep - 20}%, rgba(120,180,255,0.22) ${sweep}%, transparent ${sweep + 20}%)`,
          }}
        />
      </div>
      <div
        style={{
          width: 394,
          height: 254,
          borderRadius: "0 18px 18px 0",
          background: "linear-gradient(200deg,#3C4A66,#222A3B)",
          border: "1px solid #5A6A88",
          transformOrigin: "left center",
          transform: `rotateY(${rot}deg)`,
          boxShadow: `0 0 ${64 * glow}px rgba(76,141,255,${0.3 * glow})`,
        }}
      />
    </div>
  );
};

const ProductScene: React.FC<{ spec: ProductSpec; at: At; page?: string }> = ({ spec, at, page }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = spring({ frame: frame - at(0.07), fps, config: { damping: 200, stiffness: 110, mass: 0.8 } });
  const pill = (text: string, start: number) => {
    const s = spring({ frame: frame - start, fps, config: { damping: 12, stiffness: 190, mass: 0.6 } });
    return (
      <div
        key={text}
        style={{
          padding: "12px 22px",
          borderRadius: V2 ? 6 : 999,
          background: V2 ? "transparent" : "#E4E8EF",
          border: V2 ? "1px solid #C9D0DB" : undefined,
          fontFamily: FONT,
          fontSize: 30,
          fontWeight: 500,
          color: C.darkInk,
          opacity: Math.min(1, s * 2),
          transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`,
        }}
      >
        {text}
      </div>
    );
  };
  return (
    <Scene header page={page} decor={<Decor />}>
      <Kicker text={spec.kicker} start={at(0.02)} />
      <div style={{ marginTop: 34 }}>
        {spec.visual === "fold" ? <FoldStage start={at(0.07)} /> : null}
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            background: C.light,
            borderRadius: V2 ? 10 : 34,
            padding: V2 ? "46px 52px 44px" : "44px 48px 42px",
            opacity: card,
            transform: `translateY(${interpolate(card, [0, 1], [70, 0])}px)`,
          }}
        >
          {V2 ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 5, background: C.blue }} />
          ) : null}
          {V2 ? null : <CardSheen start={at(0.45)} duration={40} />}
          <div style={{ fontFamily: FONT, fontSize: 27, fontWeight: 500, color: C.lightSub, letterSpacing: "0.12em" }}>
            {spec.eyebrow}
          </div>
          <div style={{ marginTop: 14 }}>
            <FlipIn text={spec.title} start={at(0.1)} size={70} color={C.darkInk} stagger={1.2} from={-70} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 30 }}>
            {spec.tags.map((t, i) => pill(t, at(0.42) + i * 6))}
          </div>
        </div>
        {spec.badge ? (
          <div style={{ marginTop: 28, display: "flex" }}>
            <div
              style={{
                padding: "12px 26px",
                borderRadius: V2 ? 6 : 999,
                background: "rgba(255,179,71,0.14)",
                border: "1px solid rgba(255,179,71,0.4)",
                fontFamily: FONT,
                fontSize: 30,
                fontWeight: 500,
                color: C.amber,
                opacity: interpolate(frame, [at(0.39), at(0.39) + 12], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                transform: `translateY(${interpolate(frame, [at(0.39), at(0.39) + 16], [18, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}px)`,
              }}
            >
              {spec.badge}
            </div>
          </div>
        ) : null}
      </div>
    </Scene>
  );
};

/* ============================================================ 阶段卡 */
const PhaseCard: React.FC<{ idx: string; label: string; start: number; accent: string; width: number }> = ({
  idx,
  label,
  start,
  accent,
  width,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = settle(frame - start, fps, 0.45);
  const bar = easeOut(frame, start + 8, 14);
  return (
    <div
      style={{
        width,
        height: V2 ? 178 : 186,
        borderRadius: V2 ? 8 : 22,
        background: V2 ? "#141A24" : C.card,
        border: V2 ? "none" : `1px solid ${C.cardLine}`,
        borderLeft: V2 ? `4px solid ${accent}` : undefined,
        padding: V2 ? "22px 26px 24px" : "24px 24px 26px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        opacity: Math.min(1, s * 1.4),
        transform: `translateY(${interpolate(s, [0, 1], [46, 0])}px) scale(${interpolate(s, [0, 1], [0.84, 1])}) rotate(${interpolate(s, [0, 1], [4, 0])}deg)`,
        boxShadow: V2 ? "inset 0 1px 0 rgba(255,255,255,0.07)" : `0 0 ${24 * bar}px ${accent}26`,
      }}
    >
      <CardSheen start={start + 10} duration={18} width={90} />
      <div
        style={{
          fontFamily: FONT,
          fontSize: V2 ? 18 : 26,
          fontWeight: 700,
          color: accent,
          letterSpacing: V2 ? "0.18em" : "0.1em",
          textAlign: V2 ? "right" : "left",
        }}
      >
        {idx}
      </div>
      <div>
        <div style={{ fontFamily: FONT, fontSize: 46, fontWeight: 700, color: C.ink }}>{label}</div>
        <div style={{ marginTop: 16, height: 4, width: `${bar * 100}%`, background: accent, borderRadius: 2, opacity: 0.9 }} />
      </div>
    </div>
  );
};

const PhasesScene: React.FC<{ spec: PhasesSpec; at: At; page?: string }> = ({ spec, at, page }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const badge = spring({ frame: frame - at(0.07), fps, config: { damping: 11, stiffness: 200, mass: 0.55 } });
  const gap = 24;
  const total = 904;
  const w = Math.floor((total - gap * (spec.phases.length - 1)) / spec.phases.length);
  const colors = [C.blue, C.cyan, C.violet, C.amber, C.coral];
  return (
    <Scene header page={page} decor={<Decor />}>
      <Kicker text={spec.kicker} start={at(0.02)} />
      <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 40 }}>
        <FlipIn text={spec.title} start={at(0.03)} size={spec.title.length > 6 ? 76 : 94} stagger={2.4} />
        {spec.badge ? (
          <div
            style={{
              padding: "10px 22px",
              borderRadius: 999,
              background: "rgba(76,141,255,0.16)",
              border: "1px solid rgba(76,141,255,0.45)",
              fontFamily: FONT,
              fontSize: 28,
              fontWeight: 500,
              color: C.blue,
              transform: `scale(${badge}) rotate(${interpolate(badge, [0, 1], [-8, 0])}deg)`,
            }}
          >
            {spec.badge}
          </div>
        ) : null}
      </div>
      {spec.chips?.length ? (
        <div style={{ display: "flex", gap: 14, marginTop: 42 }}>
          {spec.chips.map((c, i) => (
            <ElasticChip key={c} label={c} start={at(0.18) + i * 6} />
          ))}
        </div>
      ) : null}
      <div style={{ display: "flex", gap, marginTop: 56 }}>
        {spec.phases.map((p, i) => (
          <PhaseCard
            key={p}
            idx={String(i + 1).padStart(2, "0")}
            label={p}
            start={at(0.26) + i * 6}
            accent={colors[i % colors.length]}
            width={w}
          />
        ))}
      </div>
      {spec.tags?.length ? (
        <div style={{ display: "flex", gap: 14, marginTop: 40 }}>
          {spec.tags.map((t, i) => {
            const s = settle(frame - (at(0.50) + i * 5), fps, 0.4);
            return (
              <div
                key={t}
                style={{
                  padding: "14px 28px",
                  borderRadius: 14,
                  background: C.card,
                  border: `1px solid ${C.cardLine}`,
                  fontFamily: FONT,
                  fontSize: 32,
                  fontWeight: 500,
                  color: C.ink,
                  opacity: Math.min(1, s * 1.6),
                  transform: `translateY(${interpolate(s, [0, 1], [26, 0])}px) scale(${interpolate(s, [0, 1], [0.85, 1])})`,
                }}
              >
                {t}
              </div>
            );
          })}
        </div>
      ) : null}
      {spec.caption ? (
        <div style={{ marginTop: 34 }}>
          <BlurFocus text={spec.caption} start={at(0.86)} size={30} color={C.dim} stagger={0.7} />
        </div>
      ) : null}
    </Scene>
  );
};

/* ============================================================ 卡片栅格 */
const RichCard: React.FC<{ name: string; desc: string; start: number; accent: string; rotate?: number; width: number }> = ({
  name,
  desc,
  start,
  accent,
  rotate = -3,
  width,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = settle(frame - start, fps, 0.45);
  const glow = interpolate(frame, [start + 10, start + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        width,
        height: 156,
        borderRadius: 20,
        background: C.card,
        border: `1px solid ${C.cardLine}`,
        boxShadow: `0 0 ${26 * glow}px ${accent}22`,
        padding: "24px 28px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 6,
        opacity: Math.min(1, s * 1.5),
        transform: `translateY(${interpolate(s, [0, 1], [46, 0])}px) scale(${interpolate(s, [0, 1], [0.86, 1])}) rotate(${interpolate(s, [0, 1], [rotate, 0])}deg)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 8, height: 8, borderRadius: 4, background: accent }} />
        <span style={{ fontFamily: FONT, fontSize: 42, fontWeight: 700, color: C.ink }}>{name}</span>
      </div>
      <div style={{ fontFamily: FONT, fontSize: 28, color: C.sub, paddingLeft: 20 }}>{desc}</div>
    </div>
  );
};

const CardsScene: React.FC<{ spec: CardsSpec; at: At; page?: string }> = ({ spec, at, page }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stamp = spring({ frame: frame - at(0.08), fps, config: { damping: 10, stiffness: 210, mass: 0.55 } });
  const twoCol = spec.cards.length > 2;
  const gap = 24;
  const cardW = twoCol ? 428 : Math.floor((904 - gap) / 2);
  return (
    <Scene accent="amber" header page={page} decor={<Decor tint="255,190,120" />}>
      {spec.band ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 190 }}>
          <KineticBand text={spec.band} size={120} opacity={0.035} speed={0.9} color="#FFFFFF" />
        </div>
      ) : null}
      <Kicker text={spec.kicker} start={at(0.02)} accent={C.amber} />
      <div style={{ marginTop: 38, position: "relative", display: "inline-block" }}>
        <FlipIn text={spec.title} start={at(0.03)} size={96} stagger={2.2} />
        {spec.underline ? (
          <div style={{ position: "absolute", left: 4, bottom: -16 }}>
            <RoughUnderline width={spec.title.length * 92} start={at(0.15)} color={C.amber} thickness={6} seed={41} offsetY={2} />
          </div>
        ) : null}
      </div>
      {spec.stamp ? (
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 24 }}>
          <div
            style={{
              padding: "12px 28px",
              borderRadius: 14,
              background: "rgba(255,179,71,0.16)",
              border: "2px solid rgba(255,179,71,0.55)",
              fontFamily: FONT,
              fontSize: 40,
              fontWeight: 700,
              color: C.amber,
              letterSpacing: "0.04em",
              transform: `scale(${interpolate(stamp, [0, 1], [1.7, 1])}) rotate(${interpolate(stamp, [0, 1], [-8, 0])}deg)`,
              opacity: Math.min(1, stamp * 2),
            }}
          >
            {spec.stamp}
          </div>
          {spec.meta ? <BlurFocus text={spec.meta} start={at(0.14)} size={32} color={C.sub} stagger={0.8} /> : null}
        </div>
      ) : null}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${twoCol ? 2 : 1}, ${cardW}px)`,
          gap,
          marginTop: 56,
        }}
      >
        {spec.cards.map((c, i) => (
          <RichCard
            key={c.name}
            name={c.name}
            desc={c.desc}
            start={at(0.35) + i * 18}
            accent={C.amber}
            rotate={i % 2 === 0 ? -3 : 3}
            width={cardW}
          />
        ))}
      </div>
      {spec.caption ? (
        <div style={{ marginTop: 44 }}>
          <BlurFocus text={spec.caption} start={at(0.85)} size={32} color={C.sub} stagger={0.6} />
        </div>
      ) : null}
    </Scene>
  );
};

/* ============================================================ 列表 */
const RowsScene: React.FC<{ spec: RowsSpec; at: At; page?: string }> = ({ spec, at, page }) => (
  <Scene accent="amber" header page={page} decor={<Decor tint="255,190,120" />}>
    <Kicker text={spec.kicker} start={at(0.02)} accent={C.amber} />
    <div style={{ marginTop: 38, display: "flex", alignItems: "baseline", gap: 16, position: "relative" }}>
      <HighlightBar
        width={Math.min(820, spec.title.length * (spec.title.length > 8 ? 70 : 96) * 0.94)}
        height={(spec.title.length > 8 ? 70 : 96) * 0.52}
        start={at(0.06)}
        color={C.amber}
        top={(spec.title.length > 8 ? 70 : 96) * 0.52}
        opacity={0.30}
      />
      {spec.scramble ? <Scramble text={spec.title} start={at(0.04)} size={96} perChar={1.2} tail={10} /> : null}
      {spec.scramble ? (
        spec.sub ? <FlipIn text={spec.sub} start={at(0.13)} size={96} stagger={2.6} /> : null
      ) : (
        <FlipIn text={spec.title} start={at(0.03)} size={spec.title.length > 8 ? 70 : 96} stagger={2.2} />
      )}
    </div>
    {!spec.scramble && spec.sub ? (
      <div style={{ marginTop: 16 }}>
        <BlurFocus text={spec.sub} start={at(0.14)} size={32} color={C.dim} stagger={0.7} />
      </div>
    ) : null}
    {spec.chips?.length ? (
      <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
        {spec.chips.map((c, i) => (
          <ElasticChip key={c} label={c} start={at(0.2) + i * 4} accent={C.amber} size={28} filled />
        ))}
      </div>
    ) : null}
    <div style={{ marginTop: 40 }}>
      {spec.rows.map((r, i) => (
        <SlideRow
          key={r.left}
          left={r.left}
          right={r.right}
          start={at(0.24 + i * (0.5 / Math.max(1, spec.rows.length - 1)))}
          accent={C.amber}
          index={i}
        />
      ))}
    </div>
  </Scene>
);

/* ============================================================ 结尾 */
const CloseCard: React.FC<{ label: string; text: string; start: number }> = ({ label, text, start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = settle(frame - start, fps, 0.45);
  const bar = easeOut(frame, start + 36, 20);
  const lab = easeOut(frame, start + 6, 16);
  if (V2) {
    return (
      <div
        style={{
          width: 904,
          borderRadius: 6,
          background: C.light,
          padding: "30px 38px 28px",
          boxSizing: "border-box",
          opacity: Math.min(1, s * 1.25),
          transform: `translateY(${interpolate(s, [0, 1], [44, 0])}px)`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "7px 14px",
            borderRadius: 3,
            background: C.amber,
            color: C.darkInk,
            fontFamily: FONT,
            fontSize: 19,
            fontWeight: 800,
            letterSpacing: "0.16em",
            opacity: lab,
          }}
        >
          {label}
        </div>
        <div style={{ marginTop: 18 }}>
          <FlipIn text={text} start={start + 10} size={64} color={C.darkInk} stagger={2.4} from={-60} />
        </div>
      </div>
    );
  }
  return (
    <div
      style={{
        width: 904,
        borderRadius: 26,
        background: C.card,
        border: `1px solid ${C.cardLine}`,
        padding: "34px 40px 32px",
        boxSizing: "border-box",
        opacity: Math.min(1, s * 1.3),
        transform: `translateY(${interpolate(s, [0, 1], [58, 0])}px) scale(${interpolate(s, [0, 1], [0.93, 1])})`,
        boxShadow: `0 0 ${34 * bar}px rgba(255,179,71,0.16)`,
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontSize: 24,
          fontWeight: 700,
          color: C.amber,
          letterSpacing: `${interpolate(lab, [0, 1], [0.42, 0.2])}em`,
          opacity: lab,
        }}
      >
        {label}
      </div>
      <div style={{ marginTop: 12 }}>
        <FlipIn text={text} start={start + 12} size={72} color={C.ink} stagger={3.2} from={-80} />
      </div>
      <div style={{ marginTop: 26, height: 4, background: "rgba(255,255,255,0.08)", borderRadius: 2 }}>
        <div style={{ height: "100%", width: `${bar * 100}%`, background: C.amber, borderRadius: 2 }} />
      </div>
    </div>
  );
};

const OutroScene: React.FC<{ spec: OutroSpec; at: At; page?: string }> = ({ spec, at, page }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const fade = interpolate(frame, [durationInFrames - 10, durationInFrames - 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <Scene accent="blue" justify="center" header page={page} decor={<Decor />}>
      <div style={{ paddingLeft: 8, opacity: fade }}>
        <BlurFocus text={spec.lead} start={at(0.01)} size={44} color={C.sub} stagger={0.8} />
        <div style={{ height: 38 }} />
        <MaskLines lines={spec.lines} start={at(0.31)} size={94} stagger={6} gradients={[false, true]} />
        <div style={{ height: V2 ? 58 : 46 }} />
        <CloseCard label={spec.card.label} text={spec.card.text} start={at(0.61)} />
      </div>
    </Scene>
  );
};

/* ============================================================ 分发 */
export const SceneRenderer: React.FC<{ scene: SceneData; audio: number }> = ({ scene, audio }) => {
  const at: At = (p) => Math.round(p * Math.max(1, audio));
  const spec: SceneSpec = scene.spec;
  const page = scene.page;

  const inner = (() => {
    switch (spec.kind) {
      case "hero":
        return <HeroScene spec={spec} at={at} />;
      case "chapter":
        return <ChapterScene spec={spec} at={at} />;
      case "stats":
        return <StatsScene spec={spec} at={at} page={page} />;
      case "product":
        return <ProductScene spec={spec} at={at} page={page} />;
      case "phases":
        return <PhasesScene spec={spec} at={at} page={page} />;
      case "cards":
        return <CardsScene spec={spec} at={at} page={page} />;
      case "rows":
        return <RowsScene spec={spec} at={at} page={page} />;
      case "outro":
        return <OutroScene spec={spec} at={at} page={page} />;
      default:
        return null;
    }
  })();

  return (
    <>
      {inner}
    </>
  );
};
