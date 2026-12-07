import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { DustMotes, Grade, LightRays, Svg, FilmGrain, EXAMPLE_LIGHTS } from "../stage";
import { BakedCard, Condensation, GlassShell, IceCubes, LayeredLiquid, OrbitRig, StudioEnv, type IceCube, type VesselShape } from "../stage3d";

/**
 * VÍ DỤ "vật anh hùng 3D trên nền SVG bake" (codex/06_surface.md · Patterns). Không phải mẫu bắt buộc.
 * Nền: 5 lớp SVG của một góc phố, bake + làm mờ theo độ sâu (tools/bake_backdrop.py), đặt thành BakedCard.
 * Vật: ly 3D (GlassShell + LayeredLiquid + IceCubes + Condensation), ánh sáng khớp mặt trời trong lớp trời.
 * Phía trên vẫn là lớp SVG của toolkit (LightRays, DustMotes, Grade, FilmGrain) để giữ look 2D của phim.
 * Render: --gl=swangle, khoảng 2 giây/khung ở 1080x1920.
 */
const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FOV = 30;
const EYE = 1.05;
const CAM = 9;
const GLASS: VesselShape = { rBottom: 0.55, rTop: 0.7, height: 2.05, wall: 0.035, base: 0.12 };
const ICE: IceCube[] = [
  { p: [-0.22, 1.5, 0.12], r: [0.3, 0.5, 0.2], s: 0.36 },
  { p: [0.2, 1.56, -0.08], r: [-0.2, 1.1, 0.4], s: 0.34 },
  { p: [0.02, 1.86, 0.08], r: [0.6, 0.2, -0.3], s: 0.33 },
  { p: [-0.18, 1.98, -0.16], r: [0.1, -0.7, 0.5], s: 0.3 },
  { p: [0.26, 2.0, 0.18], r: [-0.4, 0.3, 0.1], s: 0.28 },
];
const LAYERS = [
  { color: "#F4E3C2", top: 0.42 },
  { color: "#3E1F0C", top: 1.0 },
  { color: "#6A3D1C", top: 2 },
];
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
  const mix = interpolate(frame, [55, 140], [0, 1], { ...c, easing: Easing.inOut(Easing.cubic) });
  return (
    <>
      <OrbitRig angle={-7 + 13 * t} dist={CAM + 0.4 - 1.4 * t} y={EYE + 0.15 * t} lookAt={[0, 1.35, 0]} />
      <StudioEnv />
      {BACK.map((b) => (
        <BakedCard key={b.src} src={`stage3d-example/${b.src}.png`} z={b.z} cut={b.cut} camDist={CAM} fov={FOV} eyeY={EYE} horizon={1120 / 1920} margin={1.7} />
      ))}
      <directionalLight position={[5, 6, -7]} intensity={2.2} color="#FFE2A8" />
      <directionalLight position={[-5, 3, 6]} intensity={0.9} color="#FFD3A0" />
      <hemisphereLight args={["#FFE9C8", "#5A3A20", 0.5]} />
      {/* mặt ghế nhựa */}
      <mesh position={[0, -0.07, 0]}>
        <cylinderGeometry args={[1.9, 1.86, 0.14, 96]} />
        <meshPhysicalMaterial color="#2F8F5B" roughness={0.38} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, -0.75, 0]}>
        <cylinderGeometry args={[1.8, 2.15, 1.25, 96, 1, true]} />
        <meshPhysicalMaterial color="#1F6B42" roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
      <LayeredLiquid shape={GLASS} layers={LAYERS} level={1.5} mix={mix} mixed="#8E5A32" />
      <IceCubes cubes={ICE} frame={frame} />
      <mesh position={[0.18, 1.5, -0.12]} rotation={[0.1, 0, -0.16]}>
        <cylinderGeometry args={[0.035, 0.035, 2.7, 24, 1, true]} />
        <meshPhysicalMaterial color="#fff8ee" roughness={0.25} side={THREE.DoubleSide} />
      </mesh>
      <GlassShell shape={GLASS} />
      <Condensation shape={GLASS} />
    </>
  );
};

export const Hero3DExample: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#F3CF95" }}>
    <ThreeCanvas width={1080} height={1920} camera={{ fov: FOV, near: 0.1, far: 100, position: [0, EYE, CAM] }} gl={{ antialias: true }}>
      <Scene />
    </ThreeCanvas>
    <LightRays from={{ x: 980, y: 380 }} angle={150} spread={30} count={6} opacity={0.2} />
    <AbsoluteFill>
      <Svg>
        <DustMotes area={{ x: 120, y: 300, w: 900, h: 1100 }} count={45} />
      </Svg>
    </AbsoluteFill>
    <Grade light={EXAMPLE_LIGHTS.warmCafe} strength={0.1} vignette={0.38} />
    <FilmGrain opacity={0.05} />
  </AbsoluteFill>
);
