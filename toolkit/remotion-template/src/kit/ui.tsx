import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../fonts";
import { COLORS, TYPE } from "../theme";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Chữ khoá lớn (kênh chữ chính, thay cho phụ đề): nền giấy, băng dính, bật bằng spring, bay lên khi ra.
 * Quy tắc: ≤ 4 từ, đứng ít nhất 2,5 giây (75 frame), xuống dòng bằng "\n".
 */
export const Chip: React.FC<{
  text: string;
  at: number;
  out?: number;
  x?: number;
  y: number;
  rotate?: number;
  size?: number;
  color?: string;
  accent?: string;
}> = ({ text, at, out = 99999, x = 540, y, rotate = -2, size = TYPE.key, color = COLORS.ink, accent = COLORS.accentA }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at || frame > out + 10) return null;
  const s = spring({ frame: frame - at, fps, config: { damping: 12, mass: 0.6 } });
  const o = interpolate(frame, [out, out + 8], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + interpolate(frame, [out, out + 8], [0, -50], clamp),
        translate: "-50% -50%",
        rotate: `${rotate + (1 - s) * -6}deg`,
        scale: String(0.6 + 0.4 * s),
        opacity: Math.min(1, s * 1.6) * o,
        background: COLORS.card,
        padding: `${size * 0.22}px ${size * 0.42}px ${size * 0.26}px`,
        boxShadow: "0 16px 30px rgba(60,35,10,.28)",
        borderBottom: `${Math.round(size * 0.11)}px solid ${accent}`,
        fontFamily: FONT_FAMILY,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.02,
        letterSpacing: -1,
        color,
        whiteSpace: "pre",
        textAlign: "center",
      }}
    >
      <div style={{ position: "absolute", left: "50%", top: -20, width: 140, height: 42, translate: "-50% 0", rotate: "-4deg", background: "rgba(240,226,190,.85)" }} />
      {text}
    </div>
  );
};

/** Huy hiệu chương góc trên trái: người xem luôn biết đang ở phần nào */
export const ChapterBadge: React.FC<{ n: number; label: string }> = ({ n, label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 4, fps, config: { damping: 14 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 190,
        display: "flex",
        alignItems: "center",
        gap: 14,
        opacity: s,
        translate: `${(1 - s) * -80}px 0`,
        fontFamily: FONT_FAMILY,
        fontWeight: 800,
        fontSize: 34,
        color: COLORS.inkDeep,
        background: "rgba(255,252,242,.92)",
        padding: "8px 22px 8px 8px",
        borderRadius: 40,
        boxShadow: "0 6px 14px rgba(60,35,10,.18)",
      }}
    >
      <span style={{ width: 50, height: 50, borderRadius: 25, background: COLORS.alert, color: COLORS.card, textAlign: "center", lineHeight: "50px", fontSize: 30 }}>{n}</span>
      {label}
    </div>
  );
};

/** Thẻ thông tin: tiêu đề + 1–2 dòng (xuống dòng bằng "\n") */
export const FactCard: React.FC<{ at: number; out?: number; x: number; y: number; w: number; title: string; body?: string; accent?: string; rotate?: number }> = ({
  at,
  out = 99999,
  x,
  y,
  w,
  title,
  body,
  accent = COLORS.accentA,
  rotate = -1.5,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at || frame > out + 10) return null;
  const s = spring({ frame: frame - at, fps, config: { damping: 13, mass: 0.7 } });
  const o = interpolate(frame, [out, out + 8], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        rotate: `${rotate}deg`,
        translate: `0 ${(1 - s) * 60}px`,
        opacity: Math.min(1, s * 1.5) * o,
        background: COLORS.card,
        borderRadius: 20,
        borderLeft: `16px solid ${accent}`,
        boxShadow: "0 14px 28px rgba(60,35,10,.25)",
        padding: "22px 28px",
        fontFamily: FONT_FAMILY,
        color: COLORS.inkDeep,
      }}
    >
      <div style={{ fontWeight: 800, fontSize: TYPE.cardTitle, lineHeight: 1.1 }}>{title}</div>
      {body ? <div style={{ fontWeight: 500, fontSize: TYPE.body, lineHeight: 1.3, marginTop: 8, color: COLORS.inkSoft, whiteSpace: "pre-line" }}>{body}</div> : null}
    </div>
  );
};

/** Nền giấy ấm có quầng sáng trôi và hạt bụi bay chậm: nền "sống" mà không gây rối */
export const PaperBg: React.FC<{ tint?: string }> = ({ tint = COLORS.paperTint }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(175deg, #FBF3E2, ${tint})` }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${45 + Math.sin(frame / 60) * 12}% ${32 + Math.cos(frame / 70) * 8}%, rgba(255,250,232,.9), transparent 55%)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={random(`pb${i}x`) * 1080} cy={((random(`pb${i}y`) * 1920 - frame * (0.3 + random(`pb${i}s`) * 0.5)) % 1920 + 1920) % 1920} r={2 + random(`pb${i}r`) * 3} fill="#E3CFA6" opacity={0.5} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Cột so sánh tỉ lệ (vd. % thành phần). Số chỉ hiện khi cột đã đầy > 15% để không nhảy từ 0 */
export const Bar: React.FC<{ x: number; base: number; h: number; value: number; at: number; label: string; color: string; suffix?: string }> = ({
  x,
  base,
  h,
  value,
  at,
  label,
  color,
  suffix = "%",
}) => {
  const frame = useCurrentFrame();
  const fill = interpolate(frame, [at, at + 34], [0, value / 100], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={x} y={base - h} width={240} height={h} rx={20} fill="#FFFFFF" opacity={0.85} />
      <rect x={x + 6} y={base - h * fill} width={228} height={h * fill} fill={color} />
      <rect x={x} y={base - h} width={240} height={h} rx={20} fill="none" stroke={COLORS.ink} strokeWidth={7} />
      <text x={x + 120} y={base - (h * fill) / 2 + 24} opacity={interpolate(fill, [0.1, 0.25], [0, 1], clamp)} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={72} fill={COLORS.inkDeep}>
        {Math.round(fill * 100)}
        {suffix}
      </text>
      <text x={x + 120} y={base + 60} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={44} fill={COLORS.inkDeep}>
        {label}
      </text>
    </svg>
  );
};
