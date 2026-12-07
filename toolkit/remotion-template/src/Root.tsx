import React from "react";
import { Composition, Folder } from "remotion";
import { Film } from "./Film";
import { SCENES, sceneDur, TIMELINE } from "./kit/timing";
import { VIDEO } from "./theme";
import { S1Hook } from "./scenes/S1Hook";
import { S2Chapters } from "./scenes/S2Chapters";
import { S3Explain } from "./scenes/S3Explain";
import { S4Outro } from "./scenes/S4Outro";
import { Gallery } from "./dev/Gallery";
import { ToolboxDemo } from "./dev/ToolboxDemo";
import { CafeScene } from "./examples/CafeScene";
import { PatternsDemo } from "./examples/PatternsDemo";
import { Hero3DExample } from "./examples/Hero3DExample";
import { Gltf3DExample } from "./examples/Gltf3DExample";
import "./fonts";

const dur = (id: string) => sceneDur(SCENES.find((s) => s.id === id)!);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Film" component={Film} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={TIMELINE.total} />
    <Folder name="Scenes">
      <Composition id="Scene-S1" component={S1Hook} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={dur("S1-Hook")} />
      <Composition id="Scene-S2" component={S2Chapters} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={dur("S2-Chapters")} />
      <Composition id="Scene-S3" component={S3Explain} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={dur("S3-Explain")} />
      <Composition id="Scene-S4" component={S4Outro} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={dur("S4-Outro")} />
    </Folder>
    <Folder name="Dev">
      <Composition id="Gallery" component={Gallery} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={150} />
      <Composition id="ToolboxDemo" component={ToolboxDemo} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={150} />
      <Composition id="ExamplePatterns" component={PatternsDemo} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={300} />
      <Composition id="ExampleHero3D" component={Hero3DExample} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={150} />
      <Composition id="ExampleGltf3D" component={Gltf3DExample} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={150} />
      <Composition id="ExampleCafe" component={CafeScene} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={150} />
    </Folder>
  </>
);
