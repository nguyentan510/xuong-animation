import React from "react";
import { assetDefaults, type AssetProps } from "../kit/asset-contract";

export type SeatedGuestState = "sit" | "lean-in";

/**
 * Bóng lưng khách ngồi ghế thấp. Tách từ phim cà phê (Person trong styleframes/Corner.tsx).
 * state "lean-in": thân nghiêng về phía trước theo progress (0–1). Không vẽ mặt. detail ≥ 2 thêm nếp áo.
 */
export const SeatedGuest: React.FC<AssetProps<SeatedGuestState> & { x: number; y: number; s?: number }> = ({
  x,
  y,
  s = 1,
  state,
  progress = assetDefaults.progress,
  detail = assetDefaults.detail,
  light,
}) => {
  const lean = state === "lean-in" ? progress * 9 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M55 -10 L120 -40 L150 22" stroke="#34405A" strokeWidth={38} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M-45 -10 L-100 -35 L-120 27" stroke="#34405A" strokeWidth={38} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M128 30 l40 4 l-4 10 l-40 -2 Z M-128 34 l-40 4 l4 10 l40 -2 Z" fill="#6B4A32" />
      <g transform={`rotate(${lean} 0 -10)`}>
        <path d="M-42 -10 Q-72 -60 -56 -150 Q-42 -202 0 -207 Q46 -202 56 -150 Q70 -70 42 -10 Z" fill="#EDE6D6" />
        {detail >= 2 ? <path d="M-30 -60 Q-10 -90 -22 -140 M14 -40 Q30 -90 22 -150 M-50 -110 Q-40 -120 -30 -118" stroke="#B9B0A0" strokeWidth={4} fill="none" opacity={0.8} /> : null}
        <path d="M-42 -10 Q-72 -60 -56 -150 Q-52 -172 -40 -186 L-24 -10 Z" fill="#000" opacity={0.12} />
        <path d="M30 -150 Q60 -140 70 -95 L80 -60" stroke="#EDE6D6" strokeWidth={30} strokeLinecap="round" fill="none" />
        <path d="M56 -150 Q62 -130 60 -110" stroke={light?.rim ?? "#FFE2A8"} strokeWidth={6} opacity={0.6} fill="none" />
        <rect x={-14} y={-210} width={28} height={18} fill="#B07F5A" />
        <ellipse cx={0} cy={-246} rx={41} ry={47} fill="#231812" />
        {detail >= 2
          ? Array.from({ length: 7 }, (_, k) => <path key={k} d={`M${-30 + k * 10} -280 q4 20 ${-2 + k} 50`} stroke="#3E2C20" strokeWidth={3} fill="none" />)
          : null}
      </g>
    </g>
  );
};
