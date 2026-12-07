import React from "react";
import { useCurrentFrame } from "remotion";
import { MAI, type CharacterPalette } from "./palette";
import { blinkOpen, ik2, poseAt, type Expression, type EyeState, type PoseKey } from "./rig";

/**
 * Nhân vật 2D có khung xương (rig) vẽ bằng SVG, cel shading 3 tông, sáng từ trái trên.
 * Gốc toạ độ cục bộ = chân cổ. Đặt trong <svg> bằng x, y, scale.
 * Tư thế điều khiển bằng `poses` (khoá theo frame) và `blinks` (frame chớp mắt).
 * Phần thân dưới mặt bàn để bàn (lớp sau) che.
 */
const SHOULDER_R = { x: 124, y: 46 };
const SHOULDER_L = { x: -124, y: 46 };
const UPPER = 172;
const FORE = 162;
const HEAD_Y = -128;

export const Character: React.FC<{
  x: number;
  y: number;
  scale?: number;
  poses: PoseKey[];
  blinks?: number[];
  palette?: CharacterPalette;
  /** vẽ ly trong tay phải */
  cup?: boolean;
  /** "body" = thân + đầu, "arms" = hai tay; tách để đặt mặt bàn vào giữa */
  part?: "all" | "body" | "arms";
}> = ({ x, y, scale = 1, poses, blinks = [], palette = MAI, cup = true, part = "all" }) => {
  const frame = useCurrentFrame();
  const p = poseAt(poses, frame);
  const open = blinkOpen(frame, blinks);
  const P = palette;
  const armR = ik2(SHOULDER_R.x, SHOULDER_R.y, p.handR[0], p.handR[1], UPPER, FORE, 1);
  const armL = ik2(SHOULDER_L.x, SHOULDER_L.y, p.handL[0], p.handL[1], UPPER, FORE, -1);
  const breathe = Math.sin(frame / 28) * 2.2;

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id="ch-top" x1="0" x2="1">
          <stop offset="0" stopColor={P.top[2]} />
          <stop offset="0.35" stopColor={P.top[0]} />
          <stop offset="1" stopColor={P.top[1]} />
        </linearGradient>
        <linearGradient id="ch-skin" x1="0" x2="1">
          <stop offset="0" stopColor={P.skin[2]} />
          <stop offset="0.4" stopColor={P.skin[0]} />
          <stop offset="1" stopColor={P.skin[1]} />
        </linearGradient>
        <linearGradient id="ch-hair" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={P.hair[2]} />
          <stop offset="0.45" stopColor={P.hair[0]} />
          <stop offset="1" stopColor={P.hair[1]} />
        </linearGradient>
        <clipPath id="ch-face-clip">
          <path d={FACE} />
        </clipPath>
        <clipPath id="ch-torso-clip">
          <path d={TORSO} />
        </clipPath>
      </defs>

      <g transform={`rotate(${p.lean} 0 400) translate(0 ${breathe * 0.4})`}>
        {part !== "arms" && (<>
        {/* Thân */}
        <path d={TORSO} fill="url(#ch-top)" />
        <g clipPath="url(#ch-torso-clip)">
          <rect x="-200" y="0" width="400" height="600" fill="url(#mat-knit)" />
          <path d="M60 20 C120 40 160 120 175 600 L240 600 L240 0 Z" fill={P.top[1]} opacity="0.45" />
          {/* bóng cằm đổ xuống cổ áo */}
          <ellipse cx="10" cy="22" rx="70" ry="22" fill={P.top[1]} opacity="0.5" />
        </g>
        {/* Cổ áo bo len */}
        <path d="M-62 14 C-40 44 40 44 62 14 C48 30 -48 30 -62 14 Z" fill={P.top[1]} />
        <path d="M-66 10 C-44 52 44 52 66 10" fill="none" stroke={P.top[2]} strokeWidth="9" strokeLinecap="round" opacity="0.8" />

        {/* Cổ */}
        <path d="M-27 -40 L27 -40 L30 18 C10 30 -10 30 -30 18 Z" fill="url(#ch-skin)" />
        <path d="M-27 -30 C-5 -8 20 -8 27 -30 L27 -5 C10 8 -10 8 -27 -5 Z" fill={P.skin[1]} opacity="0.7" />

        {/* Đầu */}
        <g transform={`rotate(${p.headTilt} 0 -20) translate(0 ${HEAD_Y + breathe * 0.3})`}>
          <Head palette={P} open={open} eyes={p.eyes} mouth={p.mouth} look={p.look} brow={p.brow} />
        </g>

        </>)}
        {part !== "body" && (<>
        {/* Tay trái: tựa lên bàn */}
        <Arm palette={P} shoulder={SHOULDER_L} elbow={armL.elbow} wrist={armL.wrist} />
        <HandFlat palette={P} x={armL.wrist.x} y={armL.wrist.y} />

        {/* Tay phải: cầm ly */}
        <Arm palette={P} shoulder={SHOULDER_R} elbow={armR.elbow} wrist={armR.wrist} />
        {cup ? <CupInHand palette={P} x={armR.wrist.x} y={armR.wrist.y} tilt={p.cupTilt} /> : <HandFlat palette={P} x={armR.wrist.x} y={armR.wrist.y} />}
        </>)}
      </g>
    </g>
  );
};

const FACE =
  "M-86 -14 C-88 -96 -48 -124 0 -124 C48 -124 88 -96 86 -14 C84 46 46 98 0 102 C-46 98 -84 46 -86 -14 Z";
const TORSO =
  "M-124 30 C-150 40 -166 92 -170 165 L-178 600 L178 600 L170 165 C166 92 150 40 124 30 C80 14 42 6 0 6 C-42 6 -80 14 -124 30 Z";

const Head: React.FC<{
  palette: CharacterPalette;
  open: number;
  eyes: EyeState;
  mouth: Expression;
  look: [number, number];
  brow: number;
}> = ({ palette: P, open, eyes, mouth, look, brow }) => (
  <g>
    {/* Tóc sau */}
    <path
      d="M-108 -18 C-114 -132 -56 -164 2 -164 C62 -164 114 -128 110 -18 L114 84 C88 100 64 94 54 72 L-54 72 C-64 94 -90 100 -112 84 Z"
      fill={P.hair[1]}
    />
    {/* Tai */}
    <ellipse cx="-86" cy="6" rx="14" ry="22" fill={P.skin[0]} />
    <ellipse cx="86" cy="6" rx="14" ry="22" fill={P.skin[1]} />
    {/* Mặt */}
    <path d={FACE} fill="url(#ch-skin)" />
    <g clipPath="url(#ch-face-clip)">
      <ellipse cx="78" cy="10" rx="46" ry="120" fill={P.skin[1]} opacity="0.55" />
      <ellipse cx="0" cy="-118" rx="110" ry="40" fill={P.hair[1]} opacity="0.25" />
    </g>
    {/* Má hồng */}
    <ellipse cx="-50" cy="38" rx="20" ry="11" fill={P.blush} opacity={mouth === "smile" || eyes === "happy" ? 0.55 : 0.35} />
    <ellipse cx="50" cy="38" rx="20" ry="11" fill={P.blush} opacity={mouth === "smile" || eyes === "happy" ? 0.55 : 0.35} />
    {/* Mắt */}
    <Eye cx={-38} cy={8} open={open} state={eyes} look={look} palette={P} />
    <Eye cx={38} cy={8} open={open} state={eyes} look={look} palette={P} />
    {/* Lông mày */}
    <path d={`M-58 ${-22 - brow} Q-40 ${-32 - brow} -20 ${-24 - brow}`} fill="none" stroke={P.hair[0]} strokeWidth="6" strokeLinecap="round" />
    <path d={`M20 ${-24 - brow} Q40 ${-32 - brow} 58 ${-22 - brow}`} fill="none" stroke={P.hair[0]} strokeWidth="6" strokeLinecap="round" />
    {/* Mũi */}
    <path d="M-2 22 Q-8 38 2 40" fill="none" stroke={P.skin[1]} strokeWidth="4" strokeLinecap="round" />
    {/* Miệng */}
    <Mouth kind={mouth} palette={P} />
    {/* Tóc mái */}
    <path
      d="M-97 -24 C-98 -122 -46 -154 6 -152 C64 -150 102 -114 97 -24 C88 -40 78 -54 68 -46 C58 -62 42 -66 30 -50 C18 -68 -2 -70 -12 -52 C-24 -68 -42 -66 -52 -50 C-62 -64 -80 -58 -88 -40 Z"
      fill="url(#ch-hair)"
    />
    <path d="M-60 -118 C-30 -138 20 -140 52 -124" fill="none" stroke={P.hair[2]} strokeWidth="8" strokeLinecap="round" opacity="0.7" />
  </g>
);

const Eye: React.FC<{ cx: number; cy: number; open: number; state: EyeState; look: [number, number]; palette: CharacterPalette }> = ({
  cx,
  cy,
  open,
  state,
  look,
  palette: P,
}) => {
  if (state !== "open" || open < 0.15) {
    // mắt nhắm: "closed" cong xuống, "happy" cong lên
    const d = state === "happy" ? `M${cx - 18} ${cy + 4} Q${cx} ${cy - 12} ${cx + 18} ${cy + 4}` : `M${cx - 18} ${cy} Q${cx} ${cy + 10} ${cx + 18} ${cy}`;
    return <path d={d} fill="none" stroke={P.line} strokeWidth="5" strokeLinecap="round" />;
  }
  return (
    <g transform={`translate(${cx} ${cy}) scale(1 ${open}) translate(${-cx} ${-cy})`}>
      <ellipse cx={cx} cy={cy} rx="19" ry="14" fill="#FFFDF8" />
      <circle cx={cx + look[0] * 6} cy={cy + look[1] * 4} r="11.5" fill={P.eye} />
      <circle cx={cx + look[0] * 6} cy={cy + look[1] * 4} r="5.5" fill="#120804" />
      <circle cx={cx + look[0] * 6 - 4} cy={cy + look[1] * 4 - 4} r="3.6" fill="#FFFFFF" />
      <path d={`M${cx - 21} ${cy - 2} Q${cx} ${cy - 20} ${cx + 21} ${cy - 3}`} fill="none" stroke={P.line} strokeWidth="5" strokeLinecap="round" />
    </g>
  );
};

const Mouth: React.FC<{ kind: Expression; palette: CharacterPalette }> = ({ kind, palette: P }) => {
  if (kind === "smile")
    return (
      <g>
        <path d="M-24 56 Q0 80 24 56 Q0 66 -24 56 Z" fill={P.lip} />
        <path d="M-24 56 Q0 80 24 56" fill="none" stroke={P.line} strokeWidth="3.5" strokeLinecap="round" />
      </g>
    );
  if (kind === "sip") return <ellipse cx="0" cy="60" rx="8" ry="6" fill={P.lip} />;
  if (kind === "talk") return <path d="M-16 56 Q0 74 16 56 Q0 60 -16 56 Z" fill={P.lip} stroke={P.line} strokeWidth="2.5" />;
  return <path d="M-16 60 Q0 66 16 60" fill="none" stroke={P.lip} strokeWidth="4.5" strokeLinecap="round" />;
};

const Arm: React.FC<{ palette: CharacterPalette; shoulder: { x: number; y: number }; elbow: { ex: number; ey: number }; wrist: { x: number; y: number } }> = ({
  palette: P,
  shoulder,
  elbow,
  wrist,
}) => {
  const d = `M${shoulder.x} ${shoulder.y} L${elbow.ex} ${elbow.ey} L${wrist.x} ${wrist.y}`;
  return (
    <g>
      <path d={d} fill="none" stroke={P.top[1]} strokeWidth="80" strokeLinecap="round" strokeLinejoin="round" transform="translate(6 5)" />
      <path d={d} fill="none" stroke={P.top[0]} strokeWidth="72" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="url(#mat-knit)" strokeWidth="72" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={P.top[2]} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" transform="translate(-18 -10)" opacity="0.5" />
      {/* bo tay áo */}
      <circle cx={wrist.x} cy={wrist.y} r="34" fill={P.top[1]} />
    </g>
  );
};

const HandFlat: React.FC<{ palette: CharacterPalette; x: number; y: number }> = ({ palette: P, x, y }) => (
  <g>
    <ellipse cx={x + 8} cy={y + 30} rx="42" ry="26" fill="url(#ch-skin)" />
    <path d={`M${x - 26} ${y + 40} Q${x + 8} ${y + 58} ${x + 44} ${y + 38}`} fill="none" stroke={P.skin[1]} strokeWidth="5" strokeLinecap="round" />
  </g>
);

/** Ly gốm cầm trong lòng bàn tay: tay ôm từ bên phải, bốn ngón vòng qua mặt trước ly */
const CupInHand: React.FC<{ palette: CharacterPalette; x: number; y: number; tilt: number }> = ({ palette: P, x, y, tilt }) => {
  const cx = x - 62;
  const cy = y + 10;
  return (
    <g transform={`rotate(${tilt} ${x} ${y})`}>
      {/* thân ly */}
      <path d={`M${cx - 52} ${cy - 58} C${cx - 52} ${cy + 20} ${cx - 40} ${cy + 58} ${cx - 22} ${cy + 64} L${cx + 22} ${cy + 64} C${cx + 40} ${cy + 58} ${cx + 52} ${cy + 20} ${cx + 52} ${cy - 58} Z`} fill="url(#mat-ceramic)" />
      <path d={`M${cx - 52} ${cy - 30} C${cx - 20} ${cy - 22} ${cx + 20} ${cy - 22} ${cx + 52} ${cy - 30} L${cx + 51} ${cy - 10} C${cx + 20} ${cy - 2} ${cx - 20} ${cy - 2} ${cx - 51} ${cy - 10} Z`} fill="#B5573E" opacity="0.85" />
      {/* miệng ly */}
      <ellipse cx={cx} cy={cy - 58} rx="52" ry="13" fill="url(#mat-ceramic-inner)" />
      <ellipse cx={cx} cy={cy - 56} rx="44" ry="9" fill="url(#mat-coffee)" />
      <ellipse cx={cx - 14} cy={cy - 58} rx="10" ry="2.5" fill="#FFF3DC" opacity="0.7" />
      <ellipse cx={cx} cy={cy - 58} rx="52" ry="13" fill="none" stroke="#FFFDF7" strokeWidth="3" />
      {/* lòng bàn tay phía sau phải */}
      <ellipse cx={x - 6} cy={y + 8} rx="30" ry="40" fill={P.skin[1]} />
      {/* bốn ngón tay vòng qua mặt trước */}
      {[-30, -8, 14, 36].map((dy, i) => (
        <g key={i}>
          <rect x={cx - 6 + i * 2} y={cy + dy - 11} width={64 - i * 4} height="22" rx="11" fill="url(#ch-skin)" />
          <path d={`M${cx - 2 + i * 2} ${cy + dy + 9} L${cx + 50} ${cy + dy + 9}`} stroke={P.skin[1]} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        </g>
      ))}
      {/* ngón cái trên miệng ly phía sau */}
      <rect x={cx + 18} y={cy - 70} width="40" height="20" rx="10" fill={P.skin[0]} transform={`rotate(-20 ${cx + 38} ${cy - 60})`} />
    </g>
  );
};
