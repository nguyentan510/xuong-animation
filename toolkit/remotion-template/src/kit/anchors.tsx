import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../fonts";
import { COLORS, SAFE } from "../theme";
import { clamp } from "./ui";

/**
 * Điểm neo thông tin (codex/03_information.md → Patterns).
 */

/**
 * Dòng nguồn nhỏ ở góc, đổi theo đoạn. text lấy từ shots.json → sources (vd. "Nguồn: <báo>, 19/3/2015").
 * Đủ nhỏ để không tranh chủ thể, đủ tương phản để đọc khi dừng hình.
 */
export const SourceLine: React.FC<{
  text: string;
  at: number;
  out?: number;
  corner?: "top-left" | "top-right" | "bottom-left";
  size?: number;
  color?: string;
  plate?: string;
}> = ({ text, at, out = 99999, corner = "top-left", size = 26, color = "#FFFFFF", plate = "rgba(20,14,8,.55)" }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > out + 8) return null;
  const o = interpolate(frame, [at, at + 8, out, out + 8], [0, 1, 1, 0], clamp);
  const pos: React.CSSProperties =
    corner === "top-left"
      ? { left: SAFE.side, top: SAFE.top - 70 }
      : corner === "top-right"
        ? { right: SAFE.side, top: SAFE.top - 70 }
        : { left: SAFE.side, bottom: SAFE.bottom - 60 };
  return (
    <div
      style={{
        position: "absolute",
        ...pos,
        maxWidth: 1080 - SAFE.side * 2,
        fontFamily: FONT_FAMILY,
        fontWeight: 500,
        fontSize: size,
        color,
        background: plate,
        padding: `${size * 0.25}px ${size * 0.5}px`,
        borderRadius: size * 0.3,
        opacity: o,
      }}
    >
      {text}
    </div>
  );
};

/**
 * Ảnh thật dạng polaroid dán vào cảnh: cho người xem biết "cái này có thật".
 * src: staticFile(...) của asset có license + credit trong assets.json. Thiếu ảnh hợp lệ thì để src rỗng
 * để thấy khung giữ chỗ, không dùng ảnh không rõ giấy phép.
 */
export const PhotoCard: React.FC<{
  src?: string;
  caption: string;
  credit?: string;
  at: number;
  out?: number;
  x?: number;
  y?: number;
  width?: number;
  rotate?: number;
}> = ({ src, caption, credit, at, out = 99999, x = 540, y = 820, width = 620, rotate = -4 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at || frame > out + 12) return null;
  const s = spring({ frame: frame - at, fps, config: { damping: 13, mass: 0.7 } });
  const o = interpolate(frame, [out, out + 12], [1, 0], clamp);
  const pad = width * 0.05;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + (1 - s) * 120,
        width,
        translate: "-50% -50%",
        rotate: `${rotate + (1 - s) * 10}deg`,
        background: COLORS.card,
        padding: `${pad}px ${pad}px ${pad * 3.2}px`,
        boxShadow: "0 24px 50px rgba(30,20,10,.35)",
        opacity: Math.min(1, s * 1.5) * o,
      }}
    >
      <div style={{ width: "100%", aspectRatio: "4 / 3", background: "#CFC6B4", overflow: "hidden" }}>
        {src ? <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
      </div>
      <div style={{ position: "absolute", left: pad, right: pad, bottom: pad * 1.1, fontFamily: FONT_FAMILY, color: COLORS.ink }}>
        <div style={{ fontWeight: 700, fontSize: width * 0.06 }}>{caption}</div>
        {credit ? <div style={{ fontWeight: 400, fontSize: width * 0.032, color: COLORS.inkSoft }}>{credit}</div> : null}
      </div>
    </div>
  );
};
