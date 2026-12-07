import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "../fonts";
import { COLORS, EASE, STROKE } from "./tokens";
import { RoughShape } from "./RoughShape";
import { roughOptions } from "./rough";

/**
 * Cột biểu đồ có phân tầng (vd. 80% chất béo / 16% nước).
 * Dùng trong <svg>. Số chạy từ 0 lên giá trị trong `countFrames`.
 */
export const StackedBar: React.FC<{
  x: number;
  baseline: number;
  width: number;
  height: number;
  segments: { value: number; color: string; label?: string; pattern?: string }[];
  from?: number;
  countFrames?: number;
  seed?: number;
}> = ({ x, baseline, width, height, segments, from = 0, countFrames = 36, seed = 1 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [from, from + countFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE.enter,
  });
  let acc = 0;
  return (
    <g>
      {segments.map((s, i) => {
        const h = (s.value / 100) * height * p;
        const y = baseline - acc - h;
        acc += h;
        return (
          <g key={i}>
            <rect x={x} y={y} width={width} height={h} fill={s.color} />
            {s.pattern ? <rect x={x} y={y} width={width} height={h} fill={`url(#${s.pattern})`} /> : null}
            {s.label && p > 0.05 ? (
              <text
                x={x + width + 24}
                y={y + h / 2 + 16}
                fontFamily={FONT_FAMILY}
                fontWeight={800}
                fontSize={48}
                fill={COLORS.ink}
              >
                {`${Math.round(s.value * p)}% ${s.label}`}
              </text>
            ) : null}
          </g>
        );
      })}
      {p > 0 ? (
        <RoughShape
          cacheKey={`bar-${seed}-${Math.round(acc)}`}
          draw={(g) => g.rectangle(x, baseline - acc, width, acc, roughOptions(seed, { strokeWidth: STROKE.main }))}
        />
      ) : null}
    </g>
  );
};

/**
 * Thang đo dọc (nhiệt kế, trục biểu đồ). Trả về hàm vị trí qua `valueToY`.
 */
export const valueToY = (v: number, min: number, max: number, top: number, bottom: number) =>
  bottom - ((v - min) / (max - min)) * (bottom - top);

export const VerticalScale: React.FC<{
  x: number;
  top: number;
  bottom: number;
  min: number;
  max: number;
  major: number[];
  unit?: string;
  highlight?: number[];
}> = ({ x, top, bottom, min, max, major, unit = "°", highlight = [] }) => (
  <g>
    {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((v) => {
      const y = valueToY(v, min, max, top, bottom);
      const isMajor = major.includes(v);
      return (
        <g key={v}>
          <line x1={x} x2={x + (isMajor ? 36 : 20)} y1={y} y2={y} stroke={COLORS.ink} strokeWidth={isMajor ? 4 : 2.5} />
          {isMajor ? (
            <text
              x={x - 14}
              y={y + 11}
              textAnchor="end"
              fontFamily={FONT_FAMILY}
              fontWeight={800}
              fontSize={30}
              fill={highlight.includes(v) ? COLORS.red : COLORS.ink}
            >
              {`${v}${unit}`}
            </text>
          ) : null}
        </g>
      );
    })}
  </g>
);
