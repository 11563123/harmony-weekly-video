import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ACCENT, C, FONT, PAD, SAFE, W } from "../theme";
import { RichDecor } from "./extra";
import { MaskLines, settle } from "./textfx";
import type { ChapterSpec } from "../spec";
import { V2 } from "../variant";
import content from "../content.json";

/** 装饰层：v2 换成竖线栅格（v1 是斜向网格 + 扫描带 + 四角框） */
export const Decor: React.FC<{ tint?: string }> = ({ tint }) =>
  V2 ? <VDecor /> : <RichDecor tint={tint} />;

export const VDecor: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = settle(frame, fps, 0.7);
  const step = (W - PAD * 2) / 8;
  return (
    <>
      {/* 顶部定位亮线 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: SAFE.top,
          height: 1,
          background: `linear-gradient(90deg, transparent, rgba(255,255,255,${0.2 * p}), transparent)`,
        }}
      />
      {/* 等距竖线栅格：贴住版心，不出到底部预留区 */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: SAFE.top,
            bottom: SAFE.bottom,
            left: PAD + i * step,
            width: 1,
            background: `rgba(255,255,255,${(i % 4 === 0 ? 0.085 : 0.045) * p})`,
            transform: `scaleY(${p})`,
            transformOrigin: "top",
          }}
        />
      ))}
      {/* 左下冷光 */}
      <div
        style={{
          position: "absolute",
          left: -280,
          bottom: -300,
          width: 880,
          height: 880,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(76,141,255,0.17), rgba(76,141,255,0) 62%)",
          opacity: p,
        }}
      />
      {/* 内容区下沿刻度 */}
      <div style={{ position: "absolute", left: PAD, top: 1120, display: "flex", gap: 9, opacity: 0.55 * p }}>
        {[38, 14, 14, 14].map((w, i) => (
          <div key={i} style={{ width: w, height: 2, background: "rgba(255,255,255,0.34)" }} />
        ))}
      </div>
    </>
  );
};

/**
 * v2 章节页：不用玻璃卡 + 斜向走马带，
 * 改成「大号描边序号 + 双横线夹标题 + 纵向英文副标」的编辑版式。
 */
export const VChapter: React.FC<{ spec: ChapterSpec; at: (p: number) => number }> = ({ spec, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = ACCENT[spec.accent].main;

  const ruleTop = interpolate(frame, [at(0.02), at(0.02) + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ruleBot = interpolate(frame, [at(0.16), at(0.16) + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const numIn = settle(frame - at(0.05), fps, 0.5);
  const sweep = ((frame - at(0.0)) % 70) / 70;

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <VDecor />
      {/* 竖向副标（右侧贴边） */}
      <div
        style={{
          position: "absolute",
          right: PAD - 4,
          top: 560,
          transform: "rotate(90deg)",
          transformOrigin: "center",
          fontFamily: FONT,
          fontSize: 30,
          fontWeight: 700,
          letterSpacing: "0.42em",
          color: "rgba(255,255,255,0.5)",
          opacity: ruleBot,
          whiteSpace: "nowrap",
        }}
      >
        {spec.sub}
      </div>

      <div style={{ position: "absolute", left: PAD, right: PAD, top: 690 }}>
        {/* 描边大序号 */}
        <div
          style={{
            fontFamily: FONT,
            fontSize: 250,
            fontWeight: 900,
            lineHeight: 0.86,
            letterSpacing: "-0.02em",
            color: "transparent",
            WebkitTextStroke: `2px ${accent}`,
            opacity: 0.55 * numIn,
            transform: `translateX(${(1 - numIn) * -26}px)`,
          }}
        >
          {spec.num}
        </div>

        {/* 上横线 + 走线 */}
        <div style={{ position: "relative", height: 2, background: "rgba(255,255,255,0.14)", marginTop: 18 }}>
          <div style={{ height: 2, width: `${ruleTop * 100}%`, background: accent }} />
          <div
            style={{
              position: "absolute",
              top: -2,
              left: `${sweep * 92}%`,
              width: 90,
              height: 6,
              background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
              opacity: ruleTop * 0.9,
            }}
          />
        </div>

        <div style={{ marginTop: 34 }}>
          <MaskLines lines={[spec.title]} start={at(0.12)} size={104} stagger={0} color={C.ink} />
        </div>

        {spec.small ? (
          <div
            style={{
              marginTop: 10,
              fontFamily: FONT,
              fontSize: 34,
              fontWeight: 500,
              letterSpacing: "0.14em",
              color: C.sub,
              opacity: ruleBot,
            }}
          >
            {spec.small}
          </div>
        ) : null}

        {/* 下横线 */}
        <div style={{ position: "relative", height: 2, background: "rgba(255,255,255,0.14)", marginTop: 34, width: 904 }}>
          <div
            style={{
              height: 2,
              width: `${ruleBot * 62}%`,
              background: "rgba(255,255,255,0.55)",
            }}
          />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: PAD,
          top: 1120,
          fontFamily: FONT,
          fontSize: 22,
          letterSpacing: "0.2em",
          color: C.faint,
          opacity: ruleBot * 0.9,
        }}
      >
        {content.brand} · {content.date}
      </div>
    </AbsoluteFill>
  );
};
