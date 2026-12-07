import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "../theme";
import { ParallaxLayer, Parallax, SceneTransition, Subtitle, VerticalScale, shakeOffset, valueToY } from "../library";
import { CafeHand, SeatedGuest, StreetVendor } from "../library-assets";
import { cueProgress } from "../kit/asset-contract";
import { EXAMPLE_LIGHTS, Grade, KeyGlow, type LightSetup } from "../stage";

/**
 * Demo các công cụ còn thiếu trong Gallery: Parallax, Subtitle, asset thư viện (CafeHand, SeatedGuest, StreetVendor), shakeOffset, VerticalScale, SceneTransition, LightSetup.
 * Mở trong Studio, folder Dev → ToolboxDemo. Đây là ví dụ tham khảo, không phải quy ước.
 */
const LIGHT: LightSetup = EXAMPLE_LIGHTS.morningWindow;

export const ToolboxDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = { x: interpolate(frame, [0, 150], [0, 160]), y: 0 };
  const shake = shakeOffset("toolbox", frame, frame > 90 && frame < 110 ? 10 : 0);
  const temp = interpolate(frame, [0, 120], [20, 85], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.paper }}>
      <SceneTransition shotDuration={150} enter={{ kind: "iris", frames: 20, origin: { x: 540, y: 960 } }} exit={{ kind: "fade", frames: 12 }}>
        <Parallax offset={{ x: cam.x + shake.x, y: shake.y }}>
          <ParallaxLayer depth={0.1}>
            <svg width={1080} height={1920}>
              <rect x={0} y={0} width={1080} height={1100} fill="#CFE3EE" />
            </svg>
          </ParallaxLayer>
          <ParallaxLayer depth={0.6}>
            <svg width={1080} height={1920}>
              <circle cx={300} cy={1300} r={160} fill={COLORS.accentA} />
              <circle cx={760} cy={1380} r={110} fill={COLORS.accentB} />
            </svg>
          </ParallaxLayer>
          <ParallaxLayer depth={1} blur={3}>
            <svg width={1080} height={1920}>
              <rect x={100} y={1560} width={900} height={40} fill={COLORS.ink} />
            </svg>
          </ParallaxLayer>
        </Parallax>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <VerticalScale x={900} top={300} bottom={900} min={20} max={90} major={[20, 40, 60, 80]} unit="°" highlight={[80]} />
          <SeatedGuest x={250} y={1500} s={0.6} state="lean-in" progress={cueProgress(frame, 20, 90)} light={LIGHT} detail={3} />
          <StreetVendor x={650} y={1500} s={0.7} state="tend-stove" progress={(frame % 45) / 45} />
          <CafeHand x={880} y={1250} s={0.8} state="grip" progress={cueProgress(frame, 0, 40)} light={LIGHT} detail={3} />
          <circle cx={870} cy={valueToY(temp, 20, 90, 300, 900)} r={14} fill={COLORS.alert} />
        </svg>
        <Subtitle shotDuration={150} position="top" lines={[{ text: "Ba lớp, ba tốc độ", at: 20, emphasis: ["ba"] }]} />
        <KeyGlow light={LIGHT} />
        <Grade light={LIGHT} />
      </SceneTransition>
    </AbsoluteFill>
  );
};
