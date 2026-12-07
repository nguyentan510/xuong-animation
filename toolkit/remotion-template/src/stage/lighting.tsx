import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Svg } from "./Stage";

/**
 * Mô tả một thiết lập ánh sáng: key light (vị trí, màu), fill, rim, màu grade, hướng bóng.
 * Agent tự tạo LightSetup theo intent của cảnh (codex/05_light.md).
 * EXAMPLE_LIGHTS chỉ là ví dụ tham khảo, không phải danh sách để chọn.
 */
export type LightSetup = {
  key: { x: number; y: number; color: string };
  fill: string;
  rim: string;
  grade: string;
  shadowDir: { x: number; y: number };
};

export const EXAMPLE_LIGHTS: Record<string, LightSetup> = {
  warmCafe: { key: { x: 160, y: 300, color: "#FFE3B0" }, fill: "#3A2416", rim: "#FFD08A", grade: "#FF9E4A", shadowDir: { x: 1, y: 0.35 } },
  morningWindow: { key: { x: 120, y: 200, color: "#FFF4DC" }, fill: "#6B7C8F", rim: "#FFFFFF", grade: "#FFD7A0", shadowDir: { x: 1, y: 0.25 } },
  studioSoft: { key: { x: 540, y: 120, color: "#FFFFFF" }, fill: "#C9C2B8", rim: "#FFFFFF", grade: "#F4E8D8", shadowDir: { x: 0, y: 1 } },
  nightNeon: { key: { x: 900, y: 400, color: "#9FD8FF" }, fill: "#1B1033", rim: "#FF6FB5", grade: "#6A4BFF", shadowDir: { x: -1, y: 0.3 } },
};

/** Vầng sáng mềm của key light (blend screen) */
export const KeyGlow: React.FC<{ light: LightSetup; id?: string; radius?: number; intensity?: number }> = ({ light: L, id = "key", radius = 1100, intensity = 0.55 }) => {
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: intensity, pointerEvents: "none" }}>
      <Svg>
        <defs>
          <radialGradient id={`kg-${id}`} cx={L.key.x} cy={L.key.y} r={radius} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={L.key.color} stopOpacity="1" />
            <stop offset="0.45" stopColor={L.key.color} stopOpacity="0.25" />
            <stop offset="1" stopColor={L.key.color} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1080" height="1920" fill={`url(#kg-${id})`} />
      </Svg>
    </AbsoluteFill>
  );
};

/** Tia sáng (god rays) toả từ nguồn, rung nhẹ theo frame */
export const LightRays: React.FC<{ from: { x: number; y: number }; angle: number; spread?: number; count?: number; length?: number; color?: string; opacity?: number }> = ({
  from,
  angle,
  spread = 34,
  count = 5,
  length = 2100,
  color = "#FFE7B8",
  opacity = 0.32,
}) => {
  const frame = useCurrentFrame();
  const rays = Array.from({ length: count }, (_, i) => {
    const a = ((angle - spread / 2 + (spread * i) / (count - 1)) * Math.PI) / 180;
    const w = 0.035 + 0.025 * Math.sin(i * 2.1);
    const flick = 0.75 + 0.25 * Math.sin(frame / 22 + i * 1.7);
    const x1 = from.x + Math.cos(a - w) * length;
    const y1 = from.y + Math.sin(a - w) * length;
    const x2 = from.x + Math.cos(a + w) * length;
    const y2 = from.y + Math.sin(a + w) * length;
    return { d: `M${from.x} ${from.y} L${x1} ${y1} L${x2} ${y2} Z`, o: flick };
  });
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity, filter: "blur(18px)", pointerEvents: "none" }}>
      <Svg>
        <defs>
          <radialGradient id="ray-fade" cx={from.x} cy={from.y} r={length} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={color} stopOpacity="1" />
            <stop offset="0.7" stopColor={color} stopOpacity="0.15" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
        </defs>
        {rays.map((r, i) => (
          <path key={i} d={r.d} fill="url(#ray-fade)" opacity={r.o} />
        ))}
      </Svg>
    </AbsoluteFill>
  );
};

/** Grade màu toàn cảnh (soft-light) + vignette + tối góc */
export const Grade: React.FC<{ light: LightSetup; strength?: number; vignette?: number }> = ({
  light,
  strength = 0.22,
  vignette = 0.55,
}) => (
  <>
    <AbsoluteFill style={{ backgroundColor: light.grade, mixBlendMode: "soft-light", opacity: strength, pointerEvents: "none" }} />
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 75% 60% at 50% 55%, rgba(0,0,0,0) 55%, rgba(10,5,2,${vignette}) 100%)`,
        pointerEvents: "none",
      }}
    />
  </>
);

/** Hạt phim: nhiễu đổi mỗi 2 frame, rất nhẹ */
export const FilmGrain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2) % 50;
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity, pointerEvents: "none" }}>
      <Svg>
        <filter id={`grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} />
          <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.4 -0.2" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#grain-${seed})`} />
      </Svg>
    </AbsoluteFill>
  );
};

/** Độ sáng thở nhẹ (đèn quán), dùng cho opacity của glow */
export const useFlicker = (seed: number, amount = 0.06) => {
  const frame = useCurrentFrame();
  return 1 - amount + amount * Math.sin(frame / 17 + seed) * Math.sin(frame / 7.3 + seed * 2);
};

export const fadeIn = (frame: number, at: number, dur = 12) => interpolate(frame, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
