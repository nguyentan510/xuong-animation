import React from "react";
import { Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import type { Plan } from "./timing";

/** Một câu lời dẫn: public/audio/vo/<mã>.wav */
export const Vo: React.FC<{ name: string; at: number; volume?: number }> = ({ name, at, volume = 0.85 }) => (
  <Sequence from={at} layout="none" name={`Lời ${name}`}>
    <Audio src={staticFile(`audio/vo/${name}.wav`)} volume={volume} />
  </Sequence>
);

/** Phát mọi câu của một cảnh theo plan */
export const VoTrack: React.FC<{ p: Plan }> = ({ p }) => (
  <>
    {Object.keys(p.at).map((k) => (
      <Vo key={k} name={k} at={p.at[k]} />
    ))}
  </>
);

/** Hiệu ứng âm thanh: [tên file trong public/audio/sfx, frame, âm lượng 0.2–0.35] */
export const Sfx: React.FC<{ cues: [string, number, number][] }> = ({ cues }) => (
  <>
    {cues.map(([n, at, v], i) => (
      <Sequence key={i} from={at} layout="none" name={`SFX ${n}`}>
        <Audio src={staticFile(`audio/sfx/${n}.wav`)} volume={v} />
      </Sequence>
    ))}
  </>
);
