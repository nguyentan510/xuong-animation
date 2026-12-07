import React from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import type { TransitionPresentation } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { pushCut } from "@remotion/transitions/push-cut";
import { slide, type SlideDirection } from "@remotion/transitions/slide";
import { wipe, type WipeDirection } from "@remotion/transitions/wipe";
import { SceneDef, SCENES, sceneDur } from "./kit/timing";
import { COLORS } from "./theme";
import { S1Hook } from "./scenes/S1Hook";
import { S2Chapters } from "./scenes/S2Chapters";
import { S3Explain } from "./scenes/S3Explain";
import { S4Outro } from "./scenes/S4Outro";

/** Nối id cảnh trong scenes.json với component. Thêm cảnh mới: tạo file trong scenes/ rồi khai báo ở đây. */
const COMPONENTS: Record<string, React.FC> = {
  "S1-Hook": S1Hook,
  "S2-Chapters": S2Chapters,
  "S3-Explain": S3Explain,
  "S4-Outro": S4Outro,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const presentation = (t: NonNullable<SceneDef["transition"]>): TransitionPresentation<any> => {
  if (t.type === "slide") return slide({ direction: (t.dir ?? "from-right") as SlideDirection });
  if (t.type === "wipe") return wipe({ direction: (t.dir ?? "from-left") as WipeDirection });
  if (t.type === "pushCut") return pushCut({ flashColor: "#FFF6DD", flashOpacity: 0.8 });
  return fade();
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COLORS.paper }}>
    <TransitionSeries>
      {SCENES.map((s, i) => {
        const C = COMPONENTS[s.id];
        if (!C) throw new Error(`Chưa khai báo component cho cảnh "${s.id}" trong Film.tsx`);
        return (
          <React.Fragment key={s.id}>
            {i > 0 && s.transition ? <TransitionSeries.Transition presentation={presentation(s.transition)} timing={linearTiming({ durationInFrames: s.transition.dur })} /> : null}
            <TransitionSeries.Sequence durationInFrames={sceneDur(s)} name={s.id}>
              <C />
            </TransitionSeries.Sequence>
          </React.Fragment>
        );
      })}
    </TransitionSeries>
    <Audio src={staticFile("audio/music/background.wav")} volume={(f) => 0.3 * interpolate(f, [0, 6], [0.5, 1], { extrapolateRight: "clamp" })} />
  </AbsoluteFill>
);
