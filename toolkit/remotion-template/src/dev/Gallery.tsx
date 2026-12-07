import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS } from "../theme";
import {
  Camera2D,
  DrawPath,
  KineticText,
  MorphShape,
  PaperTexture,
  RoughShape,
  StackedBar,
  roughOptions,
} from "../library";

/** Trang thử thư viện motion: mở trong Studio, folder Dev → Gallery */
export const Gallery: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COLORS.paper }}>
    <PaperTexture />
    <Camera2D
      keys={[
        { at: 0, x: 540, y: 960, zoom: 1, rotate: 0 },
        { at: 150, x: 540, y: 960, zoom: 1.06, rotate: 0 },
      ]}
    >
      <AbsoluteFill style={{ top: 280, height: 200, alignItems: "center", paddingLeft: 80, paddingRight: 80 }}>
        <KineticText text="Thư viện motion" variant="title" from={4} emphasis={["motion"]} />
      </AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <DrawPath d="M 160 700 C 360 600, 720 800, 920 700" from={10} durationInFrames={24} seed={3} />
        <MorphShape
          keys={[
            { at: 20, d: "M 240 900 h 240 v 240 h -240 Z", fill: COLORS.accentA },
            { at: 70, d: "M 360 900 a 120 120 0 1 1 0 240 a 120 120 0 1 1 0 -240 Z", fill: COLORS.accentB },
          ]}
        />
        <RoughShape draw={(g) => g.circle(780, 1020, 220, roughOptions(7, { fill: COLORS.water, fillStyle: "hachure" }))} />
        <StackedBar
          x={420}
          baseline={1480}
          width={240}
          height={260}
          from={40}
          segments={[
            { value: 80, color: COLORS.accentA, label: "A" },
            { value: 20, color: COLORS.water, label: "B" },
          ]}
        />
      </svg>
    </Camera2D>
  </AbsoluteFill>
);
