import React from "react";

/**
 * Thư viện chất liệu SVG: đặt <MaterialDefs/> một lần trong mỗi <svg> dùng chúng.
 * Quy ước id: mat-<chất liệu>[-biến thể], fx-<hiệu ứng>. Ánh sáng giả định từ trái trên (khớp EXAMPLE_LIGHTS.warmCafe; đổi gradient khi đổi hướng sáng).
 */
export const MaterialDefs: React.FC = () => (
  <defs>
    {/* Gỗ: vân dọc từ nhiễu kéo dài, nhân với màu gỗ */}
    <filter id="fx-wood-grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.004 0.09" numOctaves="3" seed="11" result="n" />
      <feColorMatrix in="n" values="0 0 0 0 0.22  0 0 0 0 0.12  0 0 0 0 0.05  0 0 0 0.9 -0.25" result="g" />
      <feComposite in="g" in2="SourceGraphic" operator="in" />
    </filter>
    {/* Bề mặt thô (tường, giấy, vải): nhiễu mịn */}
    <filter id="fx-surface-noise" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n" />
      <feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.18 0" result="g" />
      <feComposite in="g" in2="SourceGraphic" operator="in" />
    </filter>
    {/* Vải đan (áo len): sọc mịn */}
    <pattern id="mat-knit" width="14" height="10" patternUnits="userSpaceOnUse">
      <path d="M0 5 Q3.5 0 7 5 T14 5" fill="none" stroke="#000" strokeOpacity="0.12" strokeWidth="2" />
    </pattern>
    {/* Gạch tường */}
    <pattern id="mat-brick" width="120" height="56" patternUnits="userSpaceOnUse">
      <rect width="120" height="56" fill="#7A4A32" />
      <rect x="2" y="2" width="116" height="24" rx="3" fill="#8E5A3C" />
      <rect x="-58" y="30" width="116" height="24" rx="3" fill="#86533A" />
      <rect x="62" y="30" width="116" height="24" rx="3" fill="#93603F" />
    </pattern>
    {/* Bóng đổ mềm */}
    <filter id="fx-soft-shadow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="14" />
    </filter>
    <filter id="fx-blur-sm" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="4" />
    </filter>
    <filter id="fx-glow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="22" />
    </filter>
    {/* Gốm men: sáng trái, highlight dọc, tối phải */}
    <linearGradient id="mat-ceramic" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#E9DFD2" />
      <stop offset="0.18" stopColor="#FFFDF8" />
      <stop offset="0.3" stopColor="#F6EEE4" />
      <stop offset="0.75" stopColor="#CDBFAE" />
      <stop offset="1" stopColor="#8F7F6E" />
    </linearGradient>
    <linearGradient id="mat-ceramic-inner" x1="0" x2="1">
      <stop offset="0" stopColor="#B9A894" />
      <stop offset="0.6" stopColor="#E7DCCD" />
      <stop offset="1" stopColor="#F7F0E6" />
    </linearGradient>
    {/* Cà phê sữa: lớp crema */}
    <radialGradient id="mat-coffee" cx="0.42" cy="0.45" r="0.65">
      <stop offset="0" stopColor="#C9925C" />
      <stop offset="0.55" stopColor="#9A6235" />
      <stop offset="0.85" stopColor="#5E3518" />
      <stop offset="1" stopColor="#3B1E0B" />
    </radialGradient>
    {/* Kim loại ấm (đèn, thìa) */}
    <linearGradient id="mat-brass" x1="0" x2="1">
      <stop offset="0" stopColor="#6E4A1E" />
      <stop offset="0.3" stopColor="#E8C27A" />
      <stop offset="0.45" stopColor="#FFF0C4" />
      <stop offset="0.7" stopColor="#B88A45" />
      <stop offset="1" stopColor="#5A3B16" />
    </linearGradient>
    {/* Thuỷ tinh: trong, viền sáng */}
    <linearGradient id="mat-glass" x1="0" x2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
      <stop offset="0.15" stopColor="#FFFFFF" stopOpacity="0.08" />
      <stop offset="0.85" stopColor="#FFFFFF" stopOpacity="0.05" />
      <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.4" />
    </linearGradient>
    {/* Gỗ mặt bàn */}
    <linearGradient id="mat-wood-table" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#A86B3C" />
      <stop offset="0.5" stopColor="#8A5530" />
      <stop offset="1" stopColor="#5C351C" />
    </linearGradient>
  </defs>
);

/** Bóng tiếp xúc dưới vật đặt trên mặt phẳng; lệch theo hướng sáng */
export const ContactShadow: React.FC<{ cx: number; cy: number; rx: number; ry: number; dx?: number; opacity?: number }> = ({ cx, cy, rx, ry, dx = 18, opacity = 0.55 }) => (
  <g>
    <ellipse cx={cx + dx * 2} cy={cy + 6} rx={rx * 1.25} ry={ry * 1.4} fill="#1A0D05" opacity={opacity * 0.5} filter="url(#fx-soft-shadow)" />
    <ellipse cx={cx + dx * 0.4} cy={cy} rx={rx} ry={ry} fill="#140902" opacity={opacity} filter="url(#fx-blur-sm)" />
  </g>
);
