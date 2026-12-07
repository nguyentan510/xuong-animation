import React from "react";
import { random, useCurrentFrame } from "remotion";

/** Hơi nước bốc lên: các làn khói uốn theo sin, mờ dần khi lên cao. Đặt trong <svg>. */
export const Steam: React.FC<{ x: number; y: number; width?: number; height?: number; wisps?: number; opacity?: number }> = ({
  x,
  y,
  width = 140,
  height = 380,
  wisps = 4,
  opacity = 0.5,
}) => {
  const frame = useCurrentFrame();
  return (
    <g style={{ filter: "blur(7px)" }} opacity={opacity}>
      <defs>
        <linearGradient id="steam-fade" x1="0" x2="0" y1="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="0.2" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {Array.from({ length: wisps }, (_, i) => {
        const ox = x - width / 2 + (width * (i + 0.5)) / wisps;
        const ph = frame / 20 + i * 1.9;
        const pts = Array.from({ length: 9 }, (_, k) => {
          const t = k / 8;
          const sway = Math.sin(ph + t * 4.2) * (8 + 34 * t);
          return [ox + sway, y - t * height] as const;
        });
        const d = pts.map(([px, py], k) => `${k === 0 ? "M" : "L"}${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
        return <path key={i} d={d} fill="none" stroke="url(#steam-fade)" strokeWidth={14 + 10 * Math.sin(i)} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Bụi lơ lửng trong tia nắng: hạt trôi chậm, xác định theo seed. Đặt trong <svg>. */
export const DustMotes: React.FC<{ count?: number; area: { x: number; y: number; w: number; h: number }; color?: string; seed?: string }> = ({
  count = 40,
  area,
  color = "#FFF1CF",
  seed = "dust",
}) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const px = area.x + ((r("x") * area.w + frame * (0.3 + r("vx")) * 0.6) % area.w);
        const py = area.y + ((r("y") * area.h - frame * (0.2 + r("vy") * 0.5) + area.h * 10) % area.h);
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / (14 + r("t") * 20) + i));
        return <circle key={i} cx={px} cy={py} r={1.2 + r("s") * 2.6} fill={color} opacity={tw * 0.8} />;
      })}
    </g>
  );
};

/** Bokeh: đốm sáng tròn mờ ở hậu cảnh, thở nhẹ. Đặt trong <svg>. */
export const Bokeh: React.FC<{ spots: { x: number; y: number; r: number; color?: string }[]; seed?: string }> = ({ spots, seed = "bokeh" }) => {
  const frame = useCurrentFrame();
  return (
    <g style={{ mixBlendMode: "screen" }}>
      {spots.map((s, i) => {
        const pulse = 0.7 + 0.3 * Math.sin(frame / 25 + random(`${seed}-${i}`) * 6);
        return (
          <g key={i} opacity={pulse}>
            <circle cx={s.x} cy={s.y} r={s.r} fill={s.color ?? "#FFC36B"} opacity={0.35} style={{ filter: "blur(3px)" }} />
            <circle cx={s.x} cy={s.y} r={s.r} fill="none" stroke={s.color ?? "#FFD89A"} strokeOpacity={0.5} strokeWidth={2} style={{ filter: "blur(1px)" }} />
          </g>
        );
      })}
    </g>
  );
};
