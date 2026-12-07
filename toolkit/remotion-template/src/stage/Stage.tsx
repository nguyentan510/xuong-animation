import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

/**
 * Stage: dựng cảnh nhiều lớp theo độ sâu (depth).
 * depth 0 = xa vô cực (đứng yên), 1 = mặt phẳng chủ thể, > 1 = tiền cảnh (dịch nhanh hơn camera).
 * Camera dịch và zoom; mỗi Layer dịch theo depth (parallax) và tự mờ theo khoảng cách tới mặt nét (DOF).
 */
export type StageCameraKey = { at: number; x?: number; y?: number; zoom?: number };
type StageCtx = { x: number; y: number; zoom: number; focus: number; dof: number };
const Ctx = createContext<StageCtx>({ x: 0, y: 0, zoom: 1, focus: 1, dof: 0 });

const camAt = (keys: StageCameraKey[], frame: number) => {
  const v = { x: 0, y: 0, zoom: 1 };
  if (keys.length === 0) return v;
  const val = (k: StageCameraKey, p: "x" | "y" | "zoom") => k[p] ?? v[p];
  let i = keys.findIndex((k, j) => j < keys.length - 1 && frame < keys[j + 1].at);
  if (i === -1) i = keys.length - 1;
  const a = keys[i];
  const b = keys[Math.min(i + 1, keys.length - 1)];
  const t = a === b ? 0 : interpolate(frame, [a.at, b.at], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return {
    x: val(a, "x") + (val(b, "x") - val(a, "x")) * t,
    y: val(a, "y") + (val(b, "y") - val(a, "y")) * t,
    zoom: val(a, "zoom") + (val(b, "zoom") - val(a, "zoom")) * t,
  };
};

export const Stage: React.FC<{
  camera?: StageCameraKey[];
  /** depth đang nét (mặc định 1 = chủ thể) */
  focus?: number;
  /** px mờ cho mỗi 1 đơn vị depth lệch khỏi focus */
  dof?: number;
  background?: string;
  children: React.ReactNode;
}> = ({ camera = [], focus = 1, dof = 7, background = "#1d140e", children }) => {
  const frame = useCurrentFrame();
  const c = camAt(camera, frame);
  return (
    <Ctx.Provider value={{ ...c, focus, dof }}>
      <AbsoluteFill style={{ backgroundColor: background, overflow: "hidden" }}>{children}</AbsoluteFill>
    </Ctx.Provider>
  );
};

/** Một lớp cảnh. `blur` ghi đè DOF tự động; `blend` cho lớp ánh sáng. */
export const Layer: React.FC<{
  depth: number;
  blur?: number;
  blend?: React.CSSProperties["mixBlendMode"];
  opacity?: number;
  name?: string;
  children: React.ReactNode;
}> = ({ depth, blur, blend, opacity = 1, name, children }) => {
  const c = useContext(Ctx);
  const b = blur ?? Math.abs(depth - c.focus) * c.dof;
  const scale = 1 + (c.zoom - 1) * depth;
  return (
    <AbsoluteFill
      data-layer={name}
      style={{
        translate: `${-c.x * depth}px ${-c.y * depth}px`,
        scale: String(scale),
        transformOrigin: "50% 60%",
        filter: b > 0.3 ? `blur(${b.toFixed(1)}px)` : undefined,
        mixBlendMode: blend,
        opacity,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Khung SVG 1080x1920 cho nội dung một lớp */
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {children}
  </svg>
);
