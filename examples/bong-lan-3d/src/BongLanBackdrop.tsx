import React from "react";
import { AbsoluteFill } from "remotion";
import { Svg } from "../stage";

/** Nền bếp bánh buổi sáng, vẽ SVG theo lớp để bake: wall (tường, cửa sổ, gạch) · shelf (kệ, hũ, tô, cây) */
const Wall: React.FC = () => (
  <Svg>
    <defs>
      <linearGradient id="bw" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#F2DDBB" />
        <stop offset="1" stopColor="#E3C397" />
      </linearGradient>
      <linearGradient id="bsky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#BFE0EE" />
        <stop offset="1" stopColor="#FFF1D2" />
      </linearGradient>
      <radialGradient id="bsun" cx="820" cy="420" r="700" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#FFF6DE" stopOpacity="0.9" />
        <stop offset="1" stopColor="#FFF6DE" stopOpacity="0" />
      </radialGradient>
      <pattern id="btile" width="90" height="46" patternUnits="userSpaceOnUse">
        <rect width="90" height="46" fill="#D9C7A8" />
        <rect x="2" y="2" width="86" height="20" rx="4" fill="#F4ECDD" />
        <rect x="-43" y="25" width="86" height="19" rx="4" fill="#EFE5D3" />
        <rect x="47" y="25" width="86" height="19" rx="4" fill="#F2E9D9" />
      </pattern>
    </defs>
    <rect width="1080" height="1920" fill="url(#bw)" />
    {/* cửa sổ */}
    <rect x="560" y="180" width="460" height="560" rx="10" fill="#8C5A34" />
    <rect x="580" y="200" width="420" height="520" fill="url(#bsky)" />
    {/* cây ngoài cửa sổ */}
    <clipPath id="bwin"><rect x="580" y="200" width="420" height="520" /></clipPath>
    <g clipPath="url(#bwin)">
    {[[640, 640, 120], [760, 600, 150], [930, 650, 130]].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx} cy={cy} r={r} fill={["#8DB66A", "#7AA75B", "#94BE74"][i]} opacity={0.9} />
    ))}
    </g>
    <rect x="780" y="200" width="20" height="520" fill="#8C5A34" />
    <rect x="580" y="450" width="420" height="18" fill="#8C5A34" />
    <rect x="540" y="730" width="500" height="34" rx="6" fill="#9C6A40" />
    {/* gạch ốp */}
    <rect x="0" y="1000" width="1080" height="920" fill="url(#btile)" />
    <rect x="0" y="992" width="1080" height="14" fill="#C9A77A" />
    {/* vệt nắng qua cửa sổ */}
    <polygon points="580,720 1000,720 760,1400 240,1400" fill="#FFF3D6" opacity="0.35" />
    <rect width="1080" height="1920" fill="url(#bsun)" />
  </Svg>
);

const Jar: React.FC<{ x: number; y: number; w: number; h: number; fill: string; lid: string }> = ({ x, y, w, h, fill, lid }) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} rx={14} fill="#FFFFFF" opacity={0.35} stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={3} />
    <rect x={x + 6} y={y - h * 0.72} width={w - 12} height={h * 0.72 - 6} rx={10} fill={fill} />
    <rect x={x - 4} y={y - h - 22} width={w + 8} height={26} rx={8} fill={lid} />
    <rect x={x + 10} y={y - h + 10} width={8} height={h - 30} rx={4} fill="#FFFFFF" opacity={0.6} />
  </g>
);

const Shelf: React.FC = () => (
  <Svg>
    {/* kệ gỗ */}
    <rect x="-20" y="820" width="700" height="30" rx="6" fill="#8A5530" />
    <rect x="-20" y="846" width="700" height="10" fill="#5E3519" opacity={0.6} />
    <rect x="80" y="850" width="18" height="60" fill="#6B3F20" />
    <rect x="560" y="850" width="18" height="60" fill="#6B3F20" />
    <Jar x={40} y={820} w={120} h={170} fill="#F8F3E8" lid="#B5763F" />
    <Jar x={190} y={820} w={100} h={130} fill="#F1E2C2" lid="#C9894B" />
    <Jar x={310} y={820} w={90} h={190} fill="#E9C27A" lid="#A86A36" />
    {/* tô trộn bột */}
    <path d="M430 760 Q430 820 500 820 L560 820 Q630 820 630 760 Z" fill="#E7EEF0" />
    <ellipse cx="530" cy="760" rx="100" ry="16" fill="#C9D6DA" />
    {/* phới đánh trứng treo */}
    <g stroke="#B8BEC2" strokeWidth="5" fill="none">
      <line x1="470" y1="540" x2="470" y2="620" stroke="#8A5530" strokeWidth="14" strokeLinecap="round" />
      <path d="M470 620 Q430 690 470 730 Q510 690 470 620" />
      <path d="M470 620 Q448 690 470 730 Q492 690 470 620" />
    </g>
  </Svg>
);

export const BongLanBackdrop: React.FC<{ layer: "wall" | "shelf" }> = ({ layer }) => <AbsoluteFill>{layer === "wall" ? <Wall /> : <Shelf />}</AbsoluteFill>;
