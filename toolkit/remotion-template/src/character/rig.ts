import { Easing, interpolate } from "remotion";

/** IK 2 khớp (vai → khuỷu → cổ tay). Khuỷu tay luôn chĩa ra ngoài thân (phía `outward`). */
export const ik2 = (sx: number, sy: number, tx: number, ty: number, l1: number, l2: number, outward: 1 | -1) => {
  const dx = tx - sx;
  const dy = ty - sy;
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5);
  const a = Math.atan2(dy, dx);
  const cosA = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const A = Math.acos(cosA);
  const cand = [a + A, a - A].map((ang) => ({ ex: sx + l1 * Math.cos(ang), ey: sy + l1 * Math.sin(ang) }));
  // ưu tiên khuỷu thấp (tự nhiên), rồi mới chĩa ra ngoài
  const score = (c: { ex: number; ey: number }) => c.ey + 0.5 * outward * c.ex;
  const elbow = score(cand[0]) > score(cand[1]) ? cand[0] : cand[1];
  return { elbow, wrist: { x: sx + d * Math.cos(a), y: sy + d * Math.sin(a) } };
};

export type Expression = "neutral" | "smile" | "sip" | "talk";
export type EyeState = "open" | "closed" | "happy";

/** Một khoá tư thế. Số được nội suy; trạng thái (mắt, miệng) đổi tại mốc khoá. */
export type PoseKey = {
  at: number;
  /** vị trí cổ tay phải / trái, toạ độ cục bộ của nhân vật (gốc = chân cổ) */
  handR?: [number, number];
  handL?: [number, number];
  headTilt?: number;
  lean?: number;
  look?: [number, number];
  brow?: number;
  cupTilt?: number;
  eyes?: EyeState;
  mouth?: Expression;
};

export type Pose = Required<Omit<PoseKey, "at">>;

export const DEFAULT_POSE: Pose = {
  handR: [110, 255],
  handL: [-110, 270],
  headTilt: 0,
  lean: 0,
  look: [0, 0],
  brow: 0,
  cupTilt: 0,
  eyes: "open",
  mouth: "neutral",
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const poseAt = (keys: PoseKey[], frame: number): Pose => {
  // gộp dần: mỗi khoá kế thừa giá trị khoá trước nếu không ghi
  const full: (Pose & { at: number })[] = [];
  keys.forEach((k, i) => full.push({ ...(i === 0 ? DEFAULT_POSE : full[i - 1]), ...k } as Pose & { at: number }));
  let i = full.findIndex((k, j) => j < full.length - 1 && frame < full[j + 1].at);
  if (i === -1) i = full.length - 1;
  const a = full[i];
  const b = full[Math.min(i + 1, full.length - 1)];
  const t = a === b ? 0 : interpolate(frame, [a.at, b.at], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const v2 = (p: [number, number], q: [number, number]): [number, number] => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  return {
    handR: v2(a.handR, b.handR),
    handL: v2(a.handL, b.handL),
    headTilt: lerp(a.headTilt, b.headTilt, t),
    lean: lerp(a.lean, b.lean, t),
    look: v2(a.look, b.look),
    brow: lerp(a.brow, b.brow, t),
    cupTilt: lerp(a.cupTilt, b.cupTilt, t),
    eyes: t > 0.6 ? b.eyes : a.eyes,
    mouth: t > 0.6 ? b.mouth : a.mouth,
  };
};

/** Chớp mắt: trả về độ mở mắt 0..1 tại frame */
export const blinkOpen = (frame: number, blinks: number[]) => {
  for (const b of blinks) {
    const d = frame - b;
    if (d >= 0 && d < 7) return d < 3 ? 1 - d / 3 : (d - 3) / 4;
  }
  return 1;
};
