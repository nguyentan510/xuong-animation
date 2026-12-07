import React, { useMemo } from "react";
import { interpolate as flubberInterpolate } from "flubber";
import { interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { COLORS, EASE, STROKE } from "./tokens";

export type MorphKey = {
  /** frame bắt đầu đạt hình này */
  at: number;
  d: string;
  fill?: string;
};

/**
 * Biến hình qua nhiều khoá: khối bơ → mặt trời, giọt dầu → khối...
 * Hình giữa hai khoá được nội suy bằng flubber, màu nội suy cùng lúc.
 */
export const MorphShape: React.FC<{
  keys: MorphKey[];
  stroke?: string;
  strokeWidth?: number;
  easing?: (t: number) => number;
  maxSegmentLength?: number;
}> = ({ keys, stroke = COLORS.ink, strokeWidth = STROKE.main, easing = EASE.camera, maxSegmentLength = 6 }) => {
  const frame = useCurrentFrame();
  const interpolators = useMemo(
    () => keys.slice(1).map((k, i) => flubberInterpolate(keys[i].d, k.d, { maxSegmentLength })),
    [keys, maxSegmentLength],
  );
  let idx = keys.findIndex((k, i) => i < keys.length - 1 && frame < keys[i + 1].at);
  if (idx === -1) idx = keys.length - 1;
  const cur = keys[idx];
  const next = keys[idx + 1];
  let d = cur.d;
  let fill = cur.fill ?? COLORS.butter;
  if (next && frame >= cur.at) {
    const t = interpolate(frame, [cur.at, next.at], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing,
    });
    d = t <= 0 ? cur.d : interpolators[idx](t);
    fill = interpolateColors(t, [0, 1], [cur.fill ?? COLORS.butter, next.fill ?? COLORS.butter]);
  }
  return <path d={d} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />;
};
