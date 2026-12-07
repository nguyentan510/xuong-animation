import React from "react";
import { AbsoluteFill } from "remotion";
import WORDS from "../content/words.json";
import { Mascot } from "../character";
import { KaraokeCaptions, HookTitle, type Word } from "../kit/captions";
import { PhotoCard, SourceLine } from "../kit/anchors";
import { plan } from "../kit/timing";

/**
 * VÍ DỤ, không phải quy ước: thử các pattern rút từ phim tham khảo (core/08_reference-study.md).
 * Karaoke captions + hook title (codex/09), source line + photo card (codex/03), prop-swap mascot + clone (codex/12).
 */
const W = WORDS as Record<string, Word[]>;

export const PatternsDemo: React.FC = () => {
  const p = plan(["01a", "01b"], 20);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#3C6E8F, #8DB7C9 55%, #7A5A3A 55%, #5A4028)" }}>
      <HookTitle lead="Vì sao" rest="trông giống mà khác hẳn?" at={0} out={p.at["01b"] - 10} />
      <SourceLine text="Nguồn: ví dụ minh hoạ, 06/12/2026" at={p.at["01a"]} />
      <PhotoCard caption="Ảnh thật đặt ở đây" credit="Ghi nguồn ảnh + giấy phép" at={p.at["01b"]} x={720} y={760} width={460} rotate={5} />
      <Mascot x={260} y={1180} prop="conical-hat" seed={1} />
      <Mascot x={470} y={1200} prop="hard-hat" walk seed={2} facing={-1} />
      {[0, 1, 2].map((i) => (
        <Mascot key={i} x={640 + i * 120} y={1240} size={90} prop="hard-hat" walk seed={10 + i} />
      ))}
      <KaraokeCaptions words={W["01a"] ?? []} at={p.at["01a"]} keywords={["khác", "hẳn?"]} />
      <KaraokeCaptions words={W["01b"] ?? []} at={p.at["01b"]} keywords={["A,", "B."]} />
    </AbsoluteFill>
  );
};
