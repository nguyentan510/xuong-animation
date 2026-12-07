import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { DustMotes, FilmGrain, Grade, LightRays, Steam, Svg } from "../stage";
import { BakedCard, StudioEnv } from "../stage3d";
import { FONT_FAMILY } from "../fonts";

/**
 * Mẫu 6 giây: bánh bông lan 3D trên nền bếp SVG bake.
 * 0–2 s: lộ bánh nguyên ổ, nắng sáng từ cửa sổ · 2.3–4 s: miếng bánh trượt ra, lộ ruột xốp · 4.3–6 s: rắc đường bột, hơi ấm bốc lên.
 */
const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FOV = 30;
const CAM = 12;
const EYE = 3.6;
// tấm tường cao 9 đơn vị, tâm ở y = 0.06 * 9 để hàng ảnh 0.56 nằm ở y = 0
const WALL_D = CAM + 4.5;
const WALL_M = 9 / (2 * WALL_D * Math.tan(((FOV / 2) * Math.PI) / 180));
const WALL_H = 0.5 + (0.06 * 9 - EYE) / 9;
const WEDGE = (44 * Math.PI) / 180;
const SUN = { key: { x: 860, y: 420, color: "#FFE9C4" }, fill: "#5A3A22", rim: "#FFD9A0", grade: "#FFB060", shadowDir: { x: -1, y: 0.4 } };

// mặt cắt dọc của ổ bánh (bán kính, độ cao): đáy phẳng, thành hơi phồng, mặt vồng
const PROFILE: [number, number][] = [
  [0, 0],
  [0.98, 0],
  [1.02, 0.04],
  [1.04, 0.3],
  [1.03, 0.62],
  [1.0, 0.8],
  [0.94, 0.9],
  [0.8, 0.96],
  [0.5, 1.0],
  [0, 1.02],
];
const topY = (r: number) => {
  for (let i = PROFILE.length - 1; i > 0; i--) {
    const [r1, y1] = PROFILE[i];
    const [r0, y0] = PROFILE[i - 1];
    if (r <= r0 && r >= r1) return y1 + ((r - r1) / (r0 - r1 || 1)) * (y0 - y1);
  }
  return 0.9;
};

const seeded = (seed: number) => {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, rnd: () => number) => void, seed = 3) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!, seeded(seed));
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
};

/** Ruột bánh: vàng trứng, lỗ khí nhỏ li ti */
const crumbTexture = () =>
  canvasTex(
    1024,
    1024,
    (g, rnd) => {
      const gr = g.createLinearGradient(0, 0, 0, 1024);
      gr.addColorStop(0, "#F8D47E");
      gr.addColorStop(1, "#EFBF5E");
      g.fillStyle = gr;
      g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 5200; i++) {
        const x = rnd() * 1024;
        const y = rnd() * 1024;
        const r = 0.8 + Math.pow(rnd(), 3) * 7;
        g.fillStyle = `rgba(176,122,40,${0.18 + rnd() * 0.3})`;
        g.beginPath();
        g.ellipse(x, y, r, r * (0.6 + rnd() * 0.6), rnd() * 3, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = `rgba(255,244,205,${0.25 + rnd() * 0.35})`;
        g.beginPath();
        g.ellipse(x - r * 0.4, y - r * 0.5, r * 0.5, r * 0.35, 0, 0, Math.PI * 2);
        g.fill();
      }
    },
    11,
  );

/** Vỏ bánh: mặt trên nâu đậm loang, thành vàng nâu, đáy vàng (canvas trên = đỉnh bánh) */
const crustTexture = () =>
  canvasTex(
    1024,
    512,
    (g, rnd) => {
      const gr = g.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, "#8A4A1A");
      gr.addColorStop(0.3, "#A05E24");
      gr.addColorStop(0.42, "#C8873C");
      gr.addColorStop(0.6, "#D39649");
      gr.addColorStop(1, "#E2AE60");
      g.fillStyle = gr;
      g.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < 260; i++) {
        const x = rnd() * 1024;
        const y = rnd() * 170;
        const r = 6 + rnd() * 18;
        g.fillStyle = rnd() < 0.5 ? `rgba(120,60,20,${0.06 + rnd() * 0.1})` : `rgba(214,140,64,${0.06 + rnd() * 0.1})`;
        g.beginPath();
        g.ellipse(x, y, r * 2, r * 0.5, 0, 0, Math.PI * 2);
        g.fill();
      }
      for (let i = 0; i < 9000; i++) {
        const y = rnd() * 512;
        g.fillStyle = y < 200 ? `rgba(90,40,12,${rnd() * 0.22})` : `rgba(150,85,30,${rnd() * 0.16})`;
        g.fillRect(rnd() * 1024, y, 1.6, 1.2);
      }
    },
    5,
  );

const woodTexture = (base: string, line: string, seed: number) =>
  canvasTex(
    1024,
    1024,
    (g, rnd) => {
      g.fillStyle = base;
      g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 140; i++) {
        const y = rnd() * 1024;
        g.strokeStyle = line;
        g.globalAlpha = 0.08 + rnd() * 0.18;
        g.lineWidth = 1 + rnd() * 4;
        g.beginPath();
        g.moveTo(0, y);
        for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x / 150 + i) * 6 + (rnd() - 0.5) * 3);
        g.stroke();
      }
      g.globalAlpha = 1;
    },
    seed,
  );

/** Mặt cắt phẳng của bánh tại góc phi (ruột bánh + viền vỏ mỏng) */
const CutFace: React.FC<{ phi: number; crumb: THREE.Texture; flip?: boolean }> = ({ phi, crumb, flip }) => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    PROFILE.forEach(([r, y], i) => (i === 0 ? sh.moveTo(r * 0.985, y + 0.01) : sh.lineTo(r * 0.985, Math.max(0.01, y - 0.015))));
    return new THREE.ShapeGeometry(sh, 24);
  }, []);
  const rim = useMemo(() => {
    const sh = new THREE.Shape();
    PROFILE.forEach(([r, y], i) => (i === 0 ? sh.moveTo(r, y) : sh.lineTo(r, y)));
    return new THREE.ShapeGeometry(sh, 24);
  }, []);
  return (
    <group rotation={[0, phi - Math.PI / 2, 0]}>
      <mesh geometry={rim} position={[0, 0, flip ? -0.001 : 0.001]}>
        <meshStandardMaterial color="#9A5522" roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo} position={[0, 0, flip ? -0.003 : 0.003]}>
        <meshStandardMaterial map={crumb} bumpMap={crumb} bumpScale={3} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

const CakePiece: React.FC<{ phiStart: number; phiLength: number; crust: THREE.Texture; crumb: THREE.Texture; faces: boolean }> = ({ phiStart, phiLength, crust, crumb, faces }) => {
  const geo = useMemo(() => new THREE.LatheGeometry(PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 160, phiStart, phiLength), [phiStart, phiLength]);
  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshPhysicalMaterial map={crust} bumpMap={crust} bumpScale={1.5} roughness={0.62} sheen={0.5} sheenColor="#FFCF8A" sheenRoughness={0.6} />
      </mesh>
      {faces && <CutFace phi={phiStart} crumb={crumb} />}
      {faces && <CutFace phi={phiStart + phiLength} crumb={crumb} flip />}
    </group>
  );
};

/** Đường bột rơi rồi đọng trên mặt bánh (seed cố định) */
const N_SUGAR = 520;
const Sugar: React.FC<{ frame: number; from: number }> = ({ frame, from }) => {
  const data = useMemo(() => {
    const rnd = seeded(29);
    return Array.from({ length: N_SUGAR }, () => {
      let a = rnd() * Math.PI * 2;
      // tránh vùng đã cắt (hướng +Z)
      if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < WEDGE / 2 + 0.05) a += WEDGE;
      const r = Math.sqrt(rnd()) * 0.95;
      return { x: Math.sin(a) * r, z: Math.cos(a) * r, y0: topY(r) + 0.004, start: from + rnd() * 34, speed: 0.05 + rnd() * 0.03, s: 0.006 + rnd() * 0.008 };
    });
  }, [from]);
  const mesh = useMemo(() => new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshStandardMaterial({ color: "#FFFDF8", roughness: 0.9 }), N_SUGAR), []);
  const o = new THREE.Object3D();
  data.forEach((d, i) => {
    const t = frame - d.start;
    const y = t < 0 ? 99 : Math.max(d.y0, 1.9 - t * d.speed);
    const drift = t < 0 ? 0 : Math.sin(t / 9 + i) * 0.02 * Math.min(1, (y - d.y0) * 2);
    o.position.set(d.x + drift, y, d.z);
    const landed = y <= d.y0 + 0.01;
    o.scale.set(landed ? d.s * 1.4 : d.s * 0.8, landed ? d.s * 0.5 : d.s * 0.8, landed ? d.s * 1.4 : d.s * 0.8);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

const Rig: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const t = interpolate(frame, [0, 180], [0, 1], { ...c, easing: Easing.inOut(Easing.sin) });
  const a = THREE.MathUtils.degToRad(-8 + 12 * t);
  const d = CAM - 2.2 * t;
  camera.position.set(Math.sin(a) * d, EYE - 0.7 * t, Math.cos(a) * d);
  camera.lookAt(0, 0.75, 0.3);
  return null;
};

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const crumb = useMemo(crumbTexture, []);
  const crust = useMemo(crustTexture, []);
  const board = useMemo(() => woodTexture("#7A4A26", "#3E220E", 7), []);
  const counter = useMemo(() => {
    const t = woodTexture("#D7B48A", "#9A7348", 9);
    t.repeat.set(3, 3);
    return t;
  }, []);
  const out = interpolate(frame, [70, 120], [0, 1], { ...c, easing: Easing.inOut(Easing.cubic) });
  const lift = Math.sin(out * Math.PI) * 0.18;
  return (
    <>
      <Rig frame={frame} />
      <StudioEnv intensity={0.45} />
      {/* tường đặt ở cuối mặt bàn (z = -4.5): hàng ảnh 0.56 (chân tường) chạm mặt bàn */}
      <BakedCard src="stage3d-bl/bl-wall.png" z={-4.5} cut={0} camDist={CAM} fov={FOV} eyeY={EYE} horizon={WALL_H} margin={WALL_M} aspect={0.62} />
      <BakedCard src="stage3d-bl/bl-shelf.png" z={-4.45} camDist={CAM} fov={FOV} eyeY={EYE} horizon={WALL_H} margin={WALL_M} aspect={0.62} />
      {/* nắng cửa sổ phải-sau, fill ấm trái-trước */}
      <directionalLight
        position={[4, 6, -5]}
        intensity={2.6}
        color="#FFE9C4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-5, 4, 6]} intensity={1.0} color="#FFD9AE" />
      <hemisphereLight args={["#FFF0D8", "#6A4428", 0.55]} />
      {/* mặt bàn bếp */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 3.5]} receiveShadow>
        <planeGeometry args={[20, 16]} />
        <meshStandardMaterial map={counter} roughness={0.55} />
      </mesh>
      {/* thớt gỗ tròn */}
      <mesh position={[0, 0.04, 0.25]} receiveShadow castShadow>
        <cylinderGeometry args={[1.95, 1.95, 0.08, 96]} />
        <meshStandardMaterial map={board} roughness={0.6} />
      </mesh>
      <group position={[0, 0.08, 0]}>
        <CakePiece phiStart={WEDGE / 2} phiLength={Math.PI * 2 - WEDGE} crust={crust} crumb={crumb} faces={out > 0.001} />
        <group position={[0, lift, out * 0.95]} rotation={[0, out * 0.35, 0]}>
          <CakePiece phiStart={-WEDGE / 2} phiLength={WEDGE} crust={crust} crumb={crumb} faces={out > 0.001} />
        </group>
        <Sugar frame={frame} from={128} />
      </group>
    </>
  );
};

const Caption: React.FC<{ lead: string; rest: string; at: number; out: number; y: number }> = ({ lead, rest, at, out, y }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 8, out - 8, out], [0, 1, 1, 0], c);
  const dy = interpolate(f, [at, at + 10], [24, 0], { ...c, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top: y, width: "100%", display: "flex", justifyContent: "center", opacity: o, translate: `0 ${dy}px` }}>
      <div style={{ fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 64, color: "#FFF6E6", background: "rgba(58,34,16,.78)", padding: "14px 30px", borderRadius: 18 }}>
        <span style={{ color: "#F7C66B" }}>{lead}</span> {rest}
      </div>
    </div>
  );
};

export const BongLan: React.FC = () => {
  const f = useCurrentFrame();
  const steam = interpolate(f, [100, 130, 180], [0, 0.45, 0.35], c);
  return (
    <AbsoluteFill style={{ backgroundColor: "#EBD3AE" }}>
      <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: FOV, near: 0.1, far: 100, position: [0, EYE, CAM] }} gl={{ antialias: true }}>
        <Scene />
      </ThreeCanvas>
      <LightRays from={{ x: 900, y: 300 }} angle={128} spread={28} count={6} opacity={0.22} />
      <AbsoluteFill>
        <Svg>
          <Steam x={520} y={1020} width={220} height={420} wisps={5} opacity={steam} />
          <DustMotes area={{ x: 200, y: 300, w: 860, h: 900 }} count={40} />
        </Svg>
      </AbsoluteFill>
      <Grade light={SUN} strength={0.1} vignette={0.36} />
      <FilmGrain opacity={0.045} />
      <Caption lead="Bánh bông lan" rest="mới ra lò" at={8} out={68} y={300} />
      <Caption lead="Ruột xốp," rest="mềm như mây" at={92} out={176} y={300} />
      <Sequence layout="none">
        <Audio src={staticFile("audio/music/background.wav")} volume={(fr) => 0.22 * interpolate(fr, [0, 12, 160, 180], [0, 1, 1, 0], c)} />
      </Sequence>
      <Sequence from={72} layout="none">
        <Audio src={staticFile("audio/sfx/slice-soft.wav")} volume={0.7} />
      </Sequence>
      <Sequence from={92} layout="none">
        <Audio src={staticFile("audio/sfx/pop-text.wav")} volume={0.4} />
      </Sequence>
      <Sequence from={130} layout="none">
        <Audio src={staticFile("audio/sfx/salt-shake.wav")} volume={0.45} />
      </Sequence>
    </AbsoluteFill>
  );
};
