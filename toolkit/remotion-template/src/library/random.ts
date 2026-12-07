import { random } from "remotion";

/** Số ngẫu nhiên xác định trong khoảng [min, max) */
export const rand = (seed: string | number, min = 0, max = 1) =>
  min + random(seed) * (max - min);

/** Rung máy quay xác định theo frame */
export const shakeOffset = (seed: string, frame: number, amplitude: number) => ({
  x: (random(`${seed}-x-${frame}`) - 0.5) * 2 * amplitude,
  y: (random(`${seed}-y-${frame}`) - 0.5) * 2 * amplitude,
});
