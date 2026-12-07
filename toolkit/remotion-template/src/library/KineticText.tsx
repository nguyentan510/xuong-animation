import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../fonts";
import { COLORS, EASE, TIMING, TYPE, type TextStyleName } from "./tokens";

/**
 * Chữ động: hiện từng từ (hoặc cả dòng), trượt lên 24px + mờ dần vào.
 * `exitAt`: frame bắt đầu biến mất (thường = cuối shot - TIMING.textOutLead).
 * `emphasis`: các từ được đổi màu nhấn.
 */
export const KineticText: React.FC<{
  text: string;
  from?: number;
  exitAt?: number;
  variant?: TextStyleName;
  mode?: "words" | "line";
  stagger?: number;
  color?: string;
  emphasis?: string[];
  emphasisColor?: string;
  align?: "left" | "center" | "right";
  maxWidth?: number;
  pop?: boolean;
}> = ({
  text,
  from = 0,
  exitAt,
  variant = "body",
  mode = "words",
  stagger = 3,
  color = COLORS.ink,
  emphasis = [],
  emphasisColor = COLORS.red,
  align = "center",
  maxWidth = 920,
  pop = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = TYPE[variant];
  const words = mode === "words" ? text.split(" ") : [text];
  const exit =
    exitAt === undefined
      ? 1
      : interpolate(frame, [exitAt, exitAt + TIMING.textOutLead], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE.exit,
        });
  if (frame < from) return null;
  return (
    <div
      style={{
        fontFamily: FONT_FAMILY,
        fontSize: t.fontSize,
        fontWeight: t.fontWeight,
        fontStyle: t.fontStyle,
        lineHeight: t.lineHeight,
        color,
        textAlign: align,
        maxWidth,
        opacity: exit,
        textWrap: "balance",
      }}
    >
      {words.map((w, i) => {
        const start = from + i * stagger;
        const p = pop
          ? spring({ frame: frame - start, fps, config: { damping: 10, mass: 0.5, stiffness: 180 } })
          : interpolate(frame, [start, start + TIMING.textIn], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASE.enter,
            });
        const isEm = emphasis.some((e) => w.replace(/[.,!?…:]/g, "") === e);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              whiteSpace: "pre",
              opacity: Math.min(1, p),
              translate: `0px ${(1 - p) * TIMING.textRise}px`,
              scale: pop ? String(0.6 + 0.4 * p) : undefined,
              color: isEm ? emphasisColor : undefined,
            }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </div>
  );
};
