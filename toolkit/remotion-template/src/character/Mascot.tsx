import React from "react";
import { random, useCurrentFrame } from "remotion";

/**
 * Linh vật khối tối giản đổi vai bằng phụ kiện (codex/12_character.md → Patterns: Prop-swap mascot).
 * Không có rig tay; nhận vai bằng mũ/vật cầm. Nhân bản = render nhiều <Mascot> với seed khác nhau.
 * Chỉ dùng khi brief.characters = true. Hình dáng, màu là ví dụ: đổi theo bản sắc phim.
 */
export type MascotProp = "none" | "conical-hat" | "hard-hat" | "glasses" | "cap";

export const Mascot: React.FC<{
  x: number;
  y: number; // vị trí chân (đáy)
  size?: number;
  color?: string;
  shade?: string;
  ink?: string;
  prop?: MascotProp;
  walk?: boolean;
  facing?: 1 | -1;
  seed?: number;
}> = ({ x, y, size = 160, color = "#D8433A", shade = "#A92F28", ink = "#22160E", prop = "none", walk = false, facing = 1, seed = 1 }) => {
  const frame = useCurrentFrame();
  const ph = frame * 0.35 + random(`m${seed}`) * 6.28;
  const bob = walk ? Math.abs(Math.sin(ph)) * size * 0.06 : Math.sin(ph * 0.4) * size * 0.015;
  const leg = walk ? Math.sin(ph) * size * 0.12 : 0;
  const blink = (frame + Math.floor(random(`b${seed}`) * 90)) % 110 < 4;
  const s = size;
  const sw = s * 0.035;
  return (
    <svg
      style={{ position: "absolute", left: x - s, top: y - s * 2, overflow: "visible" }}
      width={s * 2}
      height={s * 2}
      viewBox={`${-s} ${-s * 2} ${s * 2} ${s * 2}`}
    >
      <g transform={`scale(${facing},1)`}>
        <ellipse cx={0} cy={0} rx={s * 0.5} ry={s * 0.07} fill="rgba(0,0,0,.25)" />
        <path d={`M${-s * 0.18} ${-s * 0.25} L${-s * 0.18 + leg} 0`} stroke={ink} strokeWidth={sw * 1.4} strokeLinecap="round" />
        <path d={`M${s * 0.18} ${-s * 0.25} L${s * 0.18 - leg} 0`} stroke={ink} strokeWidth={sw * 1.4} strokeLinecap="round" />
        <g transform={`translate(0 ${-bob})`}>
          <rect x={-s * 0.4} y={-s * 1.05} width={s * 0.8} height={s * 0.8} rx={s * 0.1} fill={color} stroke={ink} strokeWidth={sw} />
          <rect x={s * 0.12} y={-s * 1.0} width={s * 0.24} height={s * 0.7} rx={s * 0.08} fill={shade} opacity={0.6} />
          {blink ? (
            <>
              <path d={`M${-s * 0.17} ${-s * 0.72} h${s * 0.1}`} stroke={ink} strokeWidth={sw} strokeLinecap="round" />
              <path d={`M${s * 0.09} ${-s * 0.72} h${s * 0.1}`} stroke={ink} strokeWidth={sw} strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx={-s * 0.12} cy={-s * 0.72} r={s * 0.05} fill={ink} />
              <circle cx={s * 0.14} cy={-s * 0.72} r={s * 0.05} fill={ink} />
            </>
          )}
          {prop === "conical-hat" && (
            <path d={`M${-s * 0.62} ${-s * 1.02} L0 ${-s * 1.5} L${s * 0.62} ${-s * 1.02} Z`} fill="#E8D49A" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
          )}
          {prop === "hard-hat" && (
            <>
              <path d={`M${-s * 0.36} ${-s * 1.04} A${s * 0.36} ${s * 0.32} 0 0 1 ${s * 0.36} ${-s * 1.04} Z`} fill="#F2B632" stroke={ink} strokeWidth={sw} />
              <rect x={-s * 0.48} y={-s * 1.08} width={s * 0.96} height={s * 0.07} rx={s * 0.03} fill="#F2B632" stroke={ink} strokeWidth={sw} />
            </>
          )}
          {prop === "cap" && (
            <>
              <path d={`M${-s * 0.34} ${-s * 1.04} A${s * 0.34} ${s * 0.26} 0 0 1 ${s * 0.34} ${-s * 1.04} Z`} fill="#3E6FB0" stroke={ink} strokeWidth={sw} />
              <path d={`M${s * 0.2} ${-s * 1.06} h${s * 0.38}`} stroke={ink} strokeWidth={sw * 2.2} strokeLinecap="round" />
            </>
          )}
          {prop === "glasses" && (
            <g fill="none" stroke={ink} strokeWidth={sw * 0.8}>
              <circle cx={-s * 0.12} cy={-s * 0.72} r={s * 0.1} />
              <circle cx={s * 0.14} cy={-s * 0.72} r={s * 0.1} />
              <path d={`M${-s * 0.02} ${-s * 0.72} h${s * 0.06}`} />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
};
