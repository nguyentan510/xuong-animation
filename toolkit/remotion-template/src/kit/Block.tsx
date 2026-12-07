import React from "react";
import { COLORS } from "../theme";

/**
 * Khối đại diện cho "đối tượng" đang so sánh (sản phẩm, nguyên liệu, gói dịch vụ...).
 * Vẽ SVG thuần, có mặt trên + mặt bên để có chiều sâu. `sag` 0→1 làm khối xệ xuống (ví dụ: chảy, mềm, hỏng).
 * Quy tắc chuyển động: vật chỉ biến đổi đúng như ngoài đời (xệ, trượt, rơi), không xoay vô cớ.
 */
export const Block: React.FC<{ x: number; y: number; color: string; sag?: number; w?: number; h?: number }> = ({ x, y, color, sag = 0, w = 260, h = 170 }) => {
  const d = 60;
  const hh = h * (1 - sag * 0.55);
  const spread = sag * 70;
  const top = y + (h - hh);
  return (
    <g>
      <ellipse cx={x + w / 2 + 24} cy={y + h + 12} rx={w / 2 + 40 + spread} ry={26} fill={COLORS.inkDeep} opacity={0.2} />
      {sag > 0.02 ? <ellipse cx={x + w / 2} cy={y + h + 2} rx={w / 2 + spread * 1.6} ry={18 + sag * 14} fill={color} stroke={COLORS.ink} strokeWidth={5} /> : null}
      <polygon points={`${x},${top} ${x + d},${top - d * 0.7} ${x + w + d},${top - d * 0.7} ${x + w},${top}`} fill="#FFFFFF" opacity={0.35} />
      <polygon points={`${x},${top} ${x + d},${top - d * 0.7} ${x + w + d},${top - d * 0.7} ${x + w},${top}`} fill={color} opacity={0.75} stroke={COLORS.ink} strokeWidth={5} />
      <polygon points={`${x + w},${top} ${x + w + d},${top - d * 0.7} ${x + w + d},${y + h - d * 0.7} ${x + w},${y + h}`} fill={color} stroke={COLORS.ink} strokeWidth={5} style={{ filter: "brightness(.8)" }} />
      <path d={`M ${x - spread * 0.3} ${y + h} L ${x} ${top} L ${x + w} ${top} L ${x + w + spread * 0.3} ${y + h} Z`} fill={color} stroke={COLORS.ink} strokeWidth={6} />
      <rect x={x + 18} y={top + 20} width={10} height={Math.max(10, hh - 50)} rx={5} fill="#fff" opacity={0.7} />
    </g>
  );
};
