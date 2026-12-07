import React, { useMemo } from "react";
import type { RoughGenerator } from "roughjs/bin/generator";
import type { Drawable } from "roughjs/bin/core";
import { roughPaths } from "./rough";

/**
 * Vẽ một hình bằng roughjs. `draw` phải xác định (dùng seed cố định).
 * `cacheKey` đổi khi hình đổi; mặc định hình chỉ tính một lần.
 */
export const RoughShape: React.FC<{
  draw: (g: RoughGenerator) => Drawable;
  cacheKey?: string | number;
  opacity?: number;
}> = ({ draw, cacheKey = "static", opacity = 1 }) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const paths = useMemo(() => roughPaths(draw), [cacheKey]);
  return (
    <g opacity={opacity}>
      {paths.map((p, i) => (
        <path
          key={i}
          d={p.d}
          stroke={p.stroke}
          strokeWidth={p.strokeWidth}
          fill={p.fill ?? "none"}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </g>
  );
};
