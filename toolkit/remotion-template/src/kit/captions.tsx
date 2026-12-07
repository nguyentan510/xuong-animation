import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../fonts";
import { COLORS, SAFE } from "../theme";
import { clamp } from "./ui";

/**
 * Phụ đề karaoke từng từ (codex/09_typography.md → Patterns: Karaoke captions).
 * Là một lựa chọn có chủ đích (brief.subtitles = true), không phải mặc định.
 *
 * words: mốc từng từ của MỘT câu, tính từ đầu câu (src/content/words.json, sinh bằng tools/word_timings.py).
 * at:    frame bắt đầu câu trong cảnh (p.at["03b"]).
 * Mỗi lần hiện một cụm ≤ groupSize từ, ngắt thêm ở dấu câu. Từ chưa đọc mờ, từ đã/đang đọc sáng,
 * từ khoá (keywords, so không phân biệt hoa thường, bỏ dấu câu) tô màu nhấn.
 */
export type Word = { text: string; startMs: number; endMs: number };

const key = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

export const groupWords = (words: Word[], groupSize = 4): Word[][] => {
  const groups: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w) => {
    cur.push(w);
    if (cur.length >= groupSize || /[,.!?;:…]$/.test(w.text)) {
      groups.push(cur);
      cur = [];
    }
  });
  if (cur.length) groups.push(cur);
  return groups;
};

export const KaraokeCaptions: React.FC<{
  words: Word[];
  at: number;
  keywords?: string[];
  groupSize?: number;
  y?: number;
  size?: number;
  color?: string;
  dim?: string;
  accent?: string;
  outline?: string;
}> = ({
  words,
  at,
  keywords = [],
  groupSize = 4,
  y = 1920 - SAFE.bottom - 120,
  size = 68,
  color = "#FFFFFF",
  dim = "rgba(255,255,255,.45)",
  accent = COLORS.accentA,
  outline = COLORS.inkDeep,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = ((frame - at) / fps) * 1000;
  const groups = groupWords(words, groupSize);
  if (!groups.length || ms < groups[0][0].startMs - 80) return null;
  const last = groups[groups.length - 1];
  if (ms > last[last.length - 1].endMs + 400) return null;
  let gi = 0;
  groups.forEach((g, i) => {
    if (ms >= g[0].startMs - 80) gi = i;
  });
  const g = groups[gi];
  const startF = at + Math.round(((g[0].startMs - 80) / 1000) * fps);
  const pop = spring({ frame: frame - startF, fps, config: { damping: 14, mass: 0.5 } });
  const ks = new Set(keywords.map(key));
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.side,
        right: SAFE.side,
        top: y,
        translate: "0 -50%",
        textAlign: "center",
        fontFamily: FONT_FAMILY,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.15,
        textTransform: "uppercase",
        scale: String(0.9 + 0.1 * pop),
        opacity: Math.min(1, pop * 2),
      }}
    >
      {g.map((w, i) => {
        const spoken = ms >= w.startMs;
        const isKey = ks.has(key(w.text));
        return (
          <span
            key={i}
            style={{
              color: spoken ? (isKey ? accent : color) : dim,
              WebkitTextStroke: `${size * 0.09}px ${outline}`,
              paintOrder: "stroke fill",
              textShadow: `0 ${size * 0.08}px 0 ${outline}`,
              marginRight: size * 0.28,
              display: "inline-block",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

/** Tiêu đề câu hỏi mở phim; phần `lead` (vd. "Ủa? Đâu ra") tô màu riêng. Đọc được trong ~2 giây. */
export const HookTitle: React.FC<{
  lead: string;
  rest: string;
  at: number;
  out?: number;
  y?: number;
  size?: number;
  leadColor?: string;
  color?: string;
  outline?: string;
}> = ({ lead, rest, at, out = 99999, y = SAFE.top + 220, size = 92, leadColor = COLORS.alert, color = "#FFFFFF", outline = COLORS.inkDeep }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at || frame > out + 10) return null;
  const s = spring({ frame: frame - at, fps, config: { damping: 11, mass: 0.6 } });
  const o = interpolate(frame, [out, out + 8], [1, 0], clamp);
  const stroke = { WebkitTextStroke: `${size * 0.1}px ${outline}`, paintOrder: "stroke fill" } as const;
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.side,
        right: SAFE.side,
        top: y,
        textAlign: "center",
        fontFamily: FONT_FAMILY,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.08,
        scale: String(0.7 + 0.3 * s),
        opacity: Math.min(1, s * 1.5) * o,
        textShadow: `0 ${size * 0.08}px 0 ${outline}`,
      }}
    >
      <span style={{ ...stroke, color: leadColor }}>{lead} </span>
      <span style={{ ...stroke, color }}>{rest}</span>
    </div>
  );
};
