import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Sfx, VoTrack } from "../kit/audio";
import { Block } from "../kit/Block";
import { Paper } from "../kit/Paper";
import { scenePlan } from "../kit/timing";
import { Chip, clamp, PaperBg } from "../kit/ui";
import { COLORS } from "../theme";

/** Câu móc: hai thứ trông giống nhau, một bên biến đổi, một bên đứng yên → câu hỏi "vì sao?" */
export const S1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const p = scenePlan("S1-Hook");
  const b = p.at["01b"];
  const sag = interpolate(frame, [20, p.end["01a"]], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.3, 1) });
  return (
    <AbsoluteFill>
      <PaperBg />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Block x={110} y={980} color={COLORS.accentA} sag={sag} />
        <Block x={600} y={980} color={COLORS.accentB} />
      </svg>
      <Chip text="GIỐNG NHAU?" at={6} out={b - 6} y={480} />
      <Chip text="A" at={b + 4} x={250} y={820} size={84} accent={COLORS.accentA} />
      <Chip text="B" at={b + 14} x={740} y={820} size={84} accent={COLORS.accentB} color={COLORS.accentBDark} rotate={2} />
      <Paper vignette={0.3} />
      <VoTrack p={p} />
      <Sfx cues={[["pop-1", 6, 0.28], ["slide-note", 30, 0.25], ["pop-3", b + 4, 0.28], ["pop-4", b + 14, 0.28]]} />
    </AbsoluteFill>
  );
};
