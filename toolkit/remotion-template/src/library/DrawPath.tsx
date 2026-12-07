import React, { useMemo } from "react";
import { evolvePath } from "@remotion/paths";
import { interpolate, useCurrentFrame } from "remotion";
import { roughOptions, roughPaths } from "./rough";
import { COLORS, EASE, STROKE } from "./tokens";

/**
 * Vẽ dần một đường SVG (nét dao, nét gạch, chữ viết tay...).
 * `rough` = true: chuyển đường sang nét vẽ tay roughjs với seed cố định.
 */
export const DrawPath: React.FC<{
  d: string;
  from?: number;
  durationInFrames?: number;
  seed?: number;
  rough?: boolean;
  stroke?: string;
  strokeWidth?: number;
  roughness?: number;
  easing?: (t: number) => number;
}> = ({
  d,
  from = 0,
  durationInFrames = 12,
  seed = 1,
  rough = true,
  stroke = COLORS.ink,
  strokeWidth = STROKE.main,
  roughness = STROKE.roughness,
  easing = EASE.enter,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [from, from + durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
  const strokes = useMemo(
    () =>
      rough
        ? roughPaths((g) => g.path(d, roughOptions(seed, { stroke, strokeWidth, roughness })))
            .filter((p) => p.fill === undefined || p.fill === "none")
            .map((p) => p.d)
        : [d],
    [d, rough, seed, stroke, strokeWidth, roughness],
  );
  if (progress <= 0) return null;
  return (
    <g>
      {strokes.map((pd, i) => {
        const evolved = evolvePath(progress, pd);
        return (
          <path
            key={i}
            d={pd}
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={evolved.strokeDasharray}
            strokeDashoffset={evolved.strokeDashoffset}
          />
        );
      })}
    </g>
  );
};
