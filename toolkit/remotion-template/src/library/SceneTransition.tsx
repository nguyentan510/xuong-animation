import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { EASE } from "./tokens";

export type TransitionKind = "none" | "fade" | "zoomThrough" | "zoomOut" | "knifeWipe" | "iris";

type Edge = { kind: TransitionKind; frames: number; origin?: { x: number; y: number } };

/**
 * Chuyển cảnh nối bằng hình, áp lên đầu (enter) và cuối (exit) một shot.
 * - zoomThrough: máy quay chui vào một điểm (dùng khi đi vào "quê hương" của khối bơ)
 * - zoomOut: lùi ra từ một điểm
 * - knifeWipe: lộ cảnh theo nét dao dọc giữa màn hình
 * - iris: mở/đóng hình tròn quanh origin (khối → mặt trời, giọt → khối)
 * Match-cut bằng biến hình nằm trong cảnh, dùng MorphShape.
 */
export const SceneTransition: React.FC<{
  shotDuration: number;
  enter?: Edge;
  exit?: Edge;
  children: React.ReactNode;
}> = ({ shotDuration, enter, exit, children }) => {
  const frame = useCurrentFrame();
  const style: React.CSSProperties = {};
  let clip: string | undefined;

  const apply = (edge: Edge, t: number, isEnter: boolean) => {
    // t: 0 = ngoài cảnh, 1 = trong cảnh
    const o = edge.origin ?? { x: 540, y: 960 };
    switch (edge.kind) {
      case "fade":
        style.opacity = t;
        break;
      case "zoomThrough":
        style.transformOrigin = `${o.x}px ${o.y}px`;
        style.scale = String(isEnter ? interpolate(t, [0, 1], [0.6, 1]) : interpolate(t, [0, 1], [8, 1]));
        style.opacity = isEnter ? t : 1;
        break;
      case "zoomOut":
        style.transformOrigin = `${o.x}px ${o.y}px`;
        style.scale = String(isEnter ? interpolate(t, [0, 1], [8, 1]) : interpolate(t, [0, 1], [0.6, 1]));
        break;
      case "knifeWipe": {
        const half = interpolate(t, [0, 1], [0, 50]);
        clip = `inset(0 ${50 - half}% 0 ${50 - half}%)`;
        break;
      }
      case "iris": {
        const r = interpolate(t, [0, 1], [0, 2300]);
        clip = `circle(${r}px at ${o.x}px ${o.y}px)`;
        break;
      }
      default:
        break;
    }
  };

  if (enter && enter.kind !== "none" && frame < enter.frames) {
    const t = interpolate(frame, [0, enter.frames], [0, 1], { extrapolateRight: "clamp", easing: EASE.enter });
    apply(enter, t, true);
  }
  if (exit && exit.kind !== "none" && frame >= shotDuration - exit.frames) {
    const t = interpolate(frame, [shotDuration - exit.frames, shotDuration], [1, 0], {
      extrapolateLeft: "clamp",
      easing: EASE.exit,
    });
    apply(exit, t, false);
  }
  return <AbsoluteFill style={{ ...style, clipPath: clip }}>{children}</AbsoluteFill>;
};
