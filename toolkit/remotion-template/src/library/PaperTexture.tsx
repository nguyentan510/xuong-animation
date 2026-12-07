import React from "react";
import { AbsoluteFill } from "remotion";

/**
 * Texture giấy 3 lớp + vignette. Hoàn toàn tĩnh (không phụ thuộc frame) nên không nhấp nháy.
 * Đặt trên cùng của mỗi cảnh, pointerEvents none.
 */
export const PaperTexture: React.FC<{ vignette?: number; grain?: number }> = ({
  vignette = 0.42,
  grain = 0.11,
}) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="none">
      <defs>
        <filter id="paper-blotch">
          <feTurbulence type="fractalNoise" baseFrequency="0.0025" numOctaves={2} seed={11} />
          <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0.16 0" />
        </filter>
        <filter id="paper-fiber">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.05" numOctaves={2} seed={3} />
          <feColorMatrix values="0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0.09 0" />
        </filter>
        <filter id="paper-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={7} />
          <feColorMatrix values={`0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.18  0 0 0 ${grain} 0`} />
        </filter>
        <radialGradient id="paper-vig" cx="50%" cy="45%" r="75%">
          <stop offset="0.55" stopColor="#2a1a0e" stopOpacity={0} />
          <stop offset="1" stopColor="#2a1a0e" stopOpacity={vignette} />
        </radialGradient>
      </defs>
      <rect width="1080" height="1920" filter="url(#paper-blotch)" />
      <rect width="1080" height="1920" filter="url(#paper-fiber)" />
      <rect width="1080" height="1920" filter="url(#paper-grain)" />
      <rect width="1080" height="1920" fill="url(#paper-vig)" />
    </svg>
  </AbsoluteFill>
);
