import React from "react";
import { assetDefaults, type AssetProps } from "../kit/asset-contract";

export type StreetVendorState = "crouch" | "tend-stove";

/**
 * Người bán hàng rong dáng xa: nón lá, đòn gánh, bếp nhỏ. Tách từ phim cà phê (Vendor1888 trong art.tsx).
 * state "tend-stove": lửa bếp thở theo progress (0–1 lặp do cue điều khiển). detail ≥ 2 thêm đòn gánh và thúng.
 * Chỉ vẽ dáng xa (không chân dung), theo lessons văn hoá của domain culture-heritage.
 */
export const StreetVendor: React.FC<AssetProps<StreetVendorState> & { x: number; y: number; s?: number; tone?: string }> = ({
  x,
  y,
  s = 1,
  tone = "#4A3826",
  state,
  progress = assetDefaults.progress,
  detail = assetDefaults.detail,
}) => {
  const fire = state === "tend-stove" ? 0.55 + 0.3 * Math.abs(Math.sin(progress * Math.PI * 2)) : 0.7;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={150} ry={14} fill="#000" opacity={0.25} />
      <path d="M-30 0 Q-40 -90 -10 -130 Q20 -140 34 -110 Q44 -60 30 0 Z" fill={tone} />
      <path d="M-10 -130 Q20 -150 40 -120" stroke="#2E2216" strokeWidth={10} fill="none" />
      <circle cx={8} cy={-150} r={20} fill="#B98A62" />
      <path d="M-50 -150 L8 -196 L66 -150 Z" fill="#E6D29E" />
      <path d="M-50 -150 L66 -150" stroke="#B89B62" strokeWidth={4} />
      <path d="M30 -100 Q70 -80 90 -50" stroke={tone} strokeWidth={18} fill="none" strokeLinecap="round" />
      <path d="M70 0 L140 0 L132 -40 L78 -40 Z" fill="#6E3A22" />
      <rect x={88} y={-30} width={34} height={20} fill="#FF7A2E" opacity={fire} />
      <path d="M80 -40 Q78 -90 105 -96 Q132 -90 130 -40 Z" fill="#3B2A1A" />
      {detail >= 2 ? (
        <g>
          <path d="M-170 -40 L-60 -60" stroke="#A88A56" strokeWidth={8} />
          <path d="M-200 0 L-120 0 L-128 -44 L-192 -44 Z" fill="#8E7350" />
          <path d="M-196 -44 L-124 -44" stroke="#6E5638" strokeWidth={5} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-186 + i * 22} y={-64} width={14} height={20} fill="#EDE6D6" />
          ))}
        </g>
      ) : null}
    </g>
  );
};
