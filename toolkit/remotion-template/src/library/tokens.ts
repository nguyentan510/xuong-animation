/**
 * Token cho thư viện motion (port từ phim bơ bản 1).
 * Màu lấy từ src/theme.ts của phim, nên đổi chủ đề chỉ cần sửa theme.ts.
 */
import { Easing } from "remotion";
import { COLORS as THEME, SAFE, VIDEO } from "../theme";

export { SAFE, VIDEO };

/** Màu thư viện dùng: ánh xạ tên cũ (butter, red) sang màu chủ đề */
export const COLORS = {
  ...THEME,
  butter: THEME.accentA,
  red: THEME.alert,
} as const;

export const BPM = 100;
/** 1 phách = 18 frame ở 30 fps, 100 BPM (khớp tools/gen_music.py) */
export const BEAT = Math.round((60 / BPM) * VIDEO.fps);
export const beats = (n: number) => Math.round(n * BEAT);

export const EASE = {
  enter: Easing.out(Easing.cubic),
  exit: Easing.in(Easing.cubic),
  camera: Easing.inOut(Easing.cubic),
  linear: Easing.linear,
} as const;

export const SPRING = {
  drop: { damping: 12, mass: 0.6 },
  soft: { damping: 200 },
  pop: { damping: 10, mass: 0.5, stiffness: 180 },
} as const;

export const TIMING = {
  textIn: 9,
  textOutLead: 6,
  textRise: 24,
  knife: 12,
  strike: 10,
  handwrite: BEAT,
  squash: 6,
  shake: 4,
} as const;

/** Nét vẽ tay (roughjs) */
export const STROKE = { main: 5, detail: 3, roughness: 1.2, bowing: 1 } as const;

/** Kiểu chữ cho KineticText / Subtitle */
export const TYPE = {
  title: { fontSize: 112, fontWeight: 800, fontStyle: "normal", lineHeight: 1.08 },
  body: { fontSize: 52, fontWeight: 500, fontStyle: "normal", lineHeight: 1.25 },
  note: { fontSize: 44, fontWeight: 500, fontStyle: "italic", lineHeight: 1.25 },
} as const;
export type TextStyleName = keyof typeof TYPE;
