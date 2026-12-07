import React from "react";
import { assetDefaults, type AssetProps } from "../kit/asset-contract";

export type CafeHandState = "grip" | "open";

/**
 * Bàn tay + cẳng tay nhìn nghiêng, không có mặt người. Tách từ phim cà phê (Hand trong art.tsx) theo Asset Contract.
 * state "grip": nắm vật; "open": xoè ra. progress 0–1 xoay cổ tay nhẹ (đưa tay vào). detail ≥ 3 thêm nếp đốt và viền sáng theo light.rim.
 */
export const CafeHand: React.FC<AssetProps<CafeHandState> & { x: number; y: number; s?: number; rot?: number; sleeve?: string; skin?: string }> = ({
  x,
  y,
  s = 1,
  rot = 0,
  sleeve = "#E9E2D2",
  skin = "#C99672",
  state,
  progress = assetDefaults.progress,
  detail = assetDefaults.detail,
  light,
}) => {
  const grip = state === "grip";
  const wrist = rot + (1 - progress) * -8;
  return (
    <g transform={`translate(${x} ${y}) rotate(${wrist}) scale(${s})`}>
      <path d="M-260 -40 L-60 -34 L-56 34 L-260 44 Z" fill={sleeve} />
      <path d="M-260 20 L-60 20 L-56 34 L-260 44 Z" fill="#000" opacity={0.1} />
      <path d="M-70 -30 Q-20 -36 10 -28 L14 26 Q-20 34 -70 30 Z" fill={skin} />
      <path d="M8 -30 Q48 -40 70 -22 Q78 -6 66 8 Q40 22 12 26 Z" fill={skin} />
      {grip ? (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${54 - i * 4} ${-18 + i * 11} q30 -4 34 8 q-2 10 -30 8`} fill={skin} stroke="#A8724F" strokeWidth={2} />
          ))}
          <path d="M30 -30 q30 -30 56 -18 q6 8 -6 12 q-22 -2 -40 14 Z" fill={skin} stroke="#A8724F" strokeWidth={2} />
        </g>
      ) : (
        <path d="M60 -20 L120 -24 L122 -10 L64 -4 Z M62 -2 L128 -2 L128 12 L62 12 Z M58 14 L120 18 L118 30 L56 26 Z" fill={skin} stroke="#A8724F" strokeWidth={2} />
      )}
      {detail >= 3 ? <path d="M-60 -20 Q-20 -26 6 -20" stroke={light?.rim ?? "#E8BE9C"} strokeWidth={5} fill="none" opacity={0.7} /> : null}
    </g>
  );
};
