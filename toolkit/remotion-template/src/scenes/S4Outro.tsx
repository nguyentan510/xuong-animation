import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../fonts";
import { Sfx, VoTrack } from "../kit/audio";
import { Block } from "../kit/Block";
import { Paper } from "../kit/Paper";
import { scenePlan } from "../kit/timing";
import { clamp, PaperBg } from "../kit/ui";
import { COLORS } from "../theme";

/** Kết: chốt thông điệp + kêu gọi lưu lại. Ruy-băng rơi đúng lúc lời đọc "Lưu lại nhé" (~78% câu) */
export const S4Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = scenePlan("S4-Outro");
  const a = p.at["04"];
  const len = p.end["04"] - a;
  const tRib = a + Math.round(len * 0.78);
  const rib = spring({ frame: frame - tRib, fps, config: { damping: 9, mass: 0.6 } });
  const l1 = interpolate(frame, [a + 2, a + 14], [0, 1], clamp);
  const l2 = interpolate(frame, [a + len * 0.4, a + len * 0.4 + 12], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <PaperBg />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Block x={150} y={1080} color={COLORS.accentA} w={230} h={150} />
        <Block x={620} y={1080} color={COLORS.accentB} w={230} h={150} />
        <g transform={`translate(0 ${(rib - 1) * 1000})`} opacity={frame >= tRib ? 1 : 0}>
          <path d="M 380 0 H 700 V 860 L 540 760 L 380 860 Z" fill={COLORS.alert} stroke={COLORS.ink} strokeWidth={8} />
          <text x={540} y={560} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={100} fill={COLORS.card}>
            LƯU
          </text>
          <text x={540} y={670} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={100} fill={COLORS.card}>
            LẠI
          </text>
        </g>
      </svg>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1360, textAlign: "center", fontFamily: FONT_FAMILY, lineHeight: 1.2, color: COLORS.inkDeep }}>
        <div style={{ fontSize: 52, fontWeight: 500, opacity: l1 }}>Không có loại tốt hay xấu.</div>
        <div style={{ fontSize: 66, fontWeight: 800, marginTop: 10, opacity: l2 }}>Chỉ có loại đúng cho việc của bạn.</div>
      </div>
      <Paper vignette={0.3} />
      <VoTrack p={p} />
      <Sfx cues={[["chime", Math.round(a + len * 0.4), 0.26], ["whoosh-in", tRib - 4, 0.3], ["shine", tRib + 22, 0.25]]} />
    </AbsoluteFill>
  );
};
