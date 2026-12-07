import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { shakeOffset } from "./random";
import { EASE } from "./tokens";

export type CameraKey = {
  at: number;
  /** tâm nhìn, toạ độ khung 1080x1920 */
  x?: number;
  y?: number;
  zoom?: number;
  rotate?: number;
};

export type CameraShake = { from: number; durationInFrames: number; amplitude: number; seed: string };

const DEFAULT = { x: 540, y: 960, zoom: 1, rotate: 0 };

/** Nội suy trạng thái máy quay tại một frame (dùng chung cho Parallax) */
export const cameraAt = (keys: CameraKey[], frame: number, easing = EASE.camera) => {
  const full = keys.map((k) => ({ ...DEFAULT, ...k }));
  if (full.length === 1) return full[0];
  const frames = full.map((k) => k.at);
  const opts = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing } as const;
  const seg = (prop: "x" | "y" | "zoom" | "rotate") =>
    interpolate(frame, frames, full.map((k) => k[prop]), opts);
  return { at: frame, x: seg("x"), y: seg("y"), zoom: seg("zoom"), rotate: seg("rotate") };
};

/**
 * Máy quay 2D: đẩy vào, lùi ra, lia, xoay, rung. Bọc toàn bộ "thế giới" của cảnh.
 * Zoom vào một điểm = đặt x, y vào điểm đó và tăng zoom.
 */
export const Camera2D: React.FC<{
  keys: CameraKey[];
  shake?: CameraShake;
  children: React.ReactNode;
}> = ({ keys, shake, children }) => {
  const frame = useCurrentFrame();
  const cam = cameraAt(keys, frame);
  let sx = 0;
  let sy = 0;
  if (shake && frame >= shake.from && frame < shake.from + shake.durationInFrames) {
    const decay = 1 - (frame - shake.from) / shake.durationInFrames;
    const o = shakeOffset(shake.seed, frame, shake.amplitude * decay);
    sx = o.x;
    sy = o.y;
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transformOrigin: `${cam.x}px ${cam.y}px`,
          translate: `${540 - cam.x + sx}px ${960 - cam.y + sy}px`,
          scale: String(cam.zoom),
          rotate: `${cam.rotate}deg`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
