import React, { createContext, useContext } from "react";
import { AbsoluteFill } from "remotion";

type Offset = { x: number; y: number };
const ParallaxContext = createContext<Offset>({ x: 0, y: 0 });

/**
 * Parallax nhiều lớp. `offset` là độ dịch của máy quay (px) tại frame hiện tại.
 * Mỗi Layer dịch offset * depth: depth 0 = đứng yên (bầu trời), 1 = theo máy quay (mặt đất gần).
 * `blur` cho lớp tiền cảnh để tạo độ sâu trường ảnh.
 */
export const Parallax: React.FC<{ offset: Offset; children: React.ReactNode }> = ({ offset, children }) => (
  <ParallaxContext.Provider value={offset}>
    <AbsoluteFill>{children}</AbsoluteFill>
  </ParallaxContext.Provider>
);

export const ParallaxLayer: React.FC<{
  depth: number;
  blur?: number;
  scale?: number;
  children: React.ReactNode;
}> = ({ depth, blur = 0, scale = 1, children }) => {
  const o = useContext(ParallaxContext);
  return (
    <AbsoluteFill
      style={{
        translate: `${-o.x * depth}px ${-o.y * depth}px`,
        scale: String(scale),
        filter: blur > 0 ? `blur(${blur}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
