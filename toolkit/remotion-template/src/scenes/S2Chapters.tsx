import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../fonts";
import { Sfx, VoTrack } from "../kit/audio";
import { Paper } from "../kit/Paper";
import { scenePlan } from "../kit/timing";
import { Chip, PaperBg } from "../kit/ui";
import { COLORS } from "../theme";

/** Báo trước cấu trúc phim: các thẻ chương bật lên đúng lúc lời đọc tới (k = vị trí trong câu, 0→1) */
const CHAPTERS = [
  { n: 1, t: "Từ đâu ra?", k: 0.22 },
  { n: 2, t: "Bên trong có gì?", k: 0.5 },
  { n: 3, t: "Dùng khi nào?", k: 0.78 },
];

export const S2Chapters: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = scenePlan("S2-Chapters");
  const a = p.at["02"];
  const len = p.end["02"] - a;
  return (
    <AbsoluteFill>
      <PaperBg />
      <Chip text="3 ĐIỀU CẦN BIẾT" at={2} y={420} />
      {CHAPTERS.map((c, i) => {
        const t = a + Math.round(c.k * len);
        const s = spring({ frame: frame - t, fps, config: { damping: 12, mass: 0.6 } });
        return (
          <div key={c.n} style={{ position: "absolute", left: 110, right: 110, top: 700 + i * 220, height: 170, display: "flex", alignItems: "center", gap: 30, padding: "0 36px", background: COLORS.card, borderRadius: 26, boxShadow: "0 14px 28px rgba(60,35,10,.22)", opacity: Math.min(1, s * 1.5), translate: `${(1 - s) * 700}px 0`, fontFamily: FONT_FAMILY }}>
            <span style={{ width: 96, height: 96, borderRadius: 48, background: COLORS.alert, color: COLORS.card, fontWeight: 800, fontSize: 56, textAlign: "center", lineHeight: "96px" }}>{c.n}</span>
            <span style={{ fontWeight: 800, fontSize: 60, color: COLORS.inkDeep }}>{c.t}</span>
          </div>
        );
      })}
      <Paper vignette={0.3} />
      <VoTrack p={p} />
      <Sfx cues={[["pop-1", 2, 0.28], ...CHAPTERS.map((c, i) => [`pop-${i + 2}`, a + Math.round(c.k * len), 0.28] as [string, number, number])]} />
    </AbsoluteFill>
  );
};
