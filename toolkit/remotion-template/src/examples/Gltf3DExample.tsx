import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { DustMotes, Grade, FilmGrain, Svg, EXAMPLE_LIGHTS } from "../stage";
import { BakedCard, ContactShadow3D, GltfAsset, LightFromSetup, OrbitRig, StudioEnv } from "../stage3d";

/**
 * VÍ DỤ "asset GLTF ngoài, chỉnh cho hợp phim" (core/11_3d-asset-pipeline.md). Không phải mẫu bắt buộc.
 * Asset: Croissant của Poly Haven (CC0), tải bằng `python3 tools/asset3d.py fetch croissant`, có thẻ ở toolkit/library-assets/3d/croissant/asset.json.
 * Cùng một model, hai cách chỉnh: trái giữ PBR gốc (detail 3), phải đổi sang toon + viền (detail 2) để hợp nền SVG minh hoạ.
 * Chuẩn hoá (fitObject) và đổi vật liệu (applyStyle), cả hai chạy trong GltfAsset, đưa cả hai về cùng chiều cao; ánh sáng (LightFromSetup) lấy từ cùng LightSetup với lớp Grade bên trên.
 * Nền: BakedCard dùng lại 5 lớp bake của ExampleHero3D. Render: --gl=swangle.
 */
const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FOV = 30;
const EYE = 1.45;
const CAM = 9;
const SRC = "library-3d/croissant/croissant_1k.gltf";
const LIGHT = EXAMPLE_LIGHTS.warmCafe;
const BACK = [
  { src: "sky", z: -34, cut: 0 },
  { src: "skyline", z: -24 },
  { src: "houses", z: -15 },
  { src: "street", z: -9 },
  { src: "sidewalk", z: -4.5 },
];

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, 150], [0, 1], { ...c, easing: Easing.inOut(Easing.sin) });
  return (
    <>
      <OrbitRig angle={-5 + 10 * t} dist={CAM - 1.5 * t} y={EYE - 0.1 * t} lookAt={[0, 0.5, 0]} />
      <StudioEnv intensity={0.45} />
      {BACK.map((b) => (
        <BakedCard key={b.src} src={`stage3d-example/${b.src}.png`} z={b.z} cut={b.cut} camDist={CAM} fov={FOV} eyeY={EYE} horizon={1120 / 1920} margin={1.7} />
      ))}
      <LightFromSetup light={LIGHT} intensity={2.2} keyZ={5} centerY={1.2} />
      {/* mặt bàn */}
      <mesh position={[0, -0.07, 0]}>
        <cylinderGeometry args={[1.8, 1.76, 0.14, 96]} />
        <meshPhysicalMaterial color="#8A5A34" roughness={0.55} clearcoat={0.2} />
      </mesh>
      <group position={[-0.62, 0, 0.3]}>
        <ContactShadow3D radius={0.6} />
        <GltfAsset src={SRC} state="spin" progress={t} turns={0.5} rotationY={0.5} fit={{ size: 0.95, pivot: "bottom" }} detail={3} position={[0, 0, 0]} />
      </group>
      <group position={[0.62, 0, 0.3]}>
        <ContactShadow3D radius={0.6} />
        <GltfAsset
          src={SRC}
          state="spin"
          progress={t}
          turns={0.5}
          rotationY={0.5}
          fit={{ size: 0.95, pivot: "bottom" }}
          style={{ kind: "toon", steps: 3, tint: "#FFE9C2", outline: { color: "#3A2012", width: 0.004 } }}
        />
      </group>
      <fog attach="fog" args={[new THREE.Color("#F3CF95"), 30, 60]} />
    </>
  );
};

export const Gltf3DExample: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#F3CF95" }}>
    <ThreeCanvas width={1080} height={1920} camera={{ fov: FOV, near: 0.1, far: 100, position: [0, EYE, CAM] }} gl={{ antialias: true }}>
      <Scene />
    </ThreeCanvas>
    <AbsoluteFill>
      <Svg>
        <DustMotes area={{ x: 120, y: 300, w: 900, h: 1100 }} count={30} />
      </Svg>
    </AbsoluteFill>
    <Grade light={LIGHT} strength={0.1} vignette={0.38} />
    <FilmGrain opacity={0.05} />
  </AbsoluteFill>
);
