import React, { useMemo } from "react";
import * as THREE from "three";

/**
 * Thân vật tròn xoay (ly, cốc, bình, lọ) mô tả bằng bán kính đáy, miệng, chiều cao, độ dày thành và đáy.
 * innerR(y) trả bán kính lòng trong ở độ cao y, dùng cho chất lỏng và vật bên trong.
 */
export type VesselShape = { rBottom: number; rTop: number; height: number; wall: number; base: number };
export const innerR = (s: VesselShape, y: number) => s.rBottom - s.wall + ((y - s.base) / (s.height - s.base)) * (s.rTop - s.rBottom);
export const outerR = (s: VesselShape, y: number) => s.rBottom + (y / s.height) * (s.rTop - s.rBottom);

const FRES_V = `varying vec3 vN; varying vec3 vV;
void main(){ vec4 wp = modelMatrix*vec4(position,1.0); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix*viewMatrix*wp; }`;
const FRES_F = `varying vec3 vN; varying vec3 vV; uniform vec3 uCol; uniform float uPow; uniform float uGain;
void main(){ float f = pow(1.0 - abs(dot(normalize(vN), vV)), uPow); gl_FragColor = vec4(uCol * f * uGain, f); }`;

const streakTexture = () => {
  const cv = document.createElement("canvas");
  cv.width = 8;
  cv.height = 256;
  const g = cv.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "rgba(255,255,255,0)");
  gr.addColorStop(0.25, "rgba(255,250,235,1)");
  gr.addColorStop(0.7, "rgba(255,245,225,.7)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 8, 256);
  return new THREE.CanvasTexture(cv);
};

/**
 * GlassShell: thuỷ tinh "đọc được" theo kiểu minh hoạ: thân trong mờ + viền Fresnel + vệt phản chiếu dọc + đáy dày.
 * Vì sao không dùng transmission cho thân: three.js không hiện vật transmission (đá, giọt) nằm bên trong một vật transmission khác.
 * Muốn thân khúc xạ nền thật (khi bên trong không có vật trong suốt), đặt refract=true.
 */
export const GlassShell: React.FC<{
  shape: VesselShape;
  /** màu viền Fresnel, nên lấy màu key light */
  rimColor?: string;
  /** độ đục thân (0.05–0.12) */
  opacity?: number;
  refract?: boolean;
  /** vệt phản chiếu: góc (radian quanh trục đứng) phía có key light */
  streaks?: { angle: number; width: number; opacity: number }[];
}> = ({ shape: s, rimColor = "#FFF1D6", opacity = 0.07, refract = false, streaks = [{ angle: 0.62, width: 0.07, opacity: 0.55 }, { angle: -0.9, width: 0.03, opacity: 0.35 }] }) => {
  const geo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(s.rBottom - 0.02, 0),
      new THREE.Vector2(s.rBottom, 0.03),
      new THREE.Vector2(s.rTop, s.height),
      new THREE.Vector2(s.rTop - s.wall, s.height),
      new THREE.Vector2(innerR(s, s.base), s.base),
      new THREE.Vector2(0, s.base),
    ];
    return new THREE.LatheGeometry(pts, 96);
  }, [s]);
  const uniforms = useMemo(() => ({ uCol: { value: new THREE.Color(rimColor) }, uPow: { value: 3 }, uGain: { value: 0.9 } }), [rimColor]);
  const streak = useMemo(streakTexture, []);
  const mid = s.height * 0.52;
  return (
    <>
      <mesh geometry={geo}>
        {refract ? (
          <meshPhysicalMaterial color="#fffaf2" transmission={1} thickness={0.25} roughness={0.03} ior={1.5} clearcoat={0.4} envMapIntensity={1.6} side={THREE.DoubleSide} />
        ) : (
          <meshPhysicalMaterial color="#fffaf2" transparent opacity={opacity} depthWrite={false} roughness={0.03} ior={1.5} clearcoat={0.4} specularIntensity={1} envMapIntensity={2.2} side={THREE.DoubleSide} />
        )}
      </mesh>
      <mesh geometry={geo} scale={[1.004, 1, 1.004]}>
        <shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} vertexShader={FRES_V} fragmentShader={FRES_F} uniforms={uniforms} />
      </mesh>
      {streaks.map((k, i) => {
        const r = outerR(s, mid) + 0.01;
        return (
          <mesh key={i} position={[Math.sin(k.angle) * r, mid, Math.cos(k.angle) * r]} rotation={[0, k.angle, 0]}>
            <planeGeometry args={[k.width, s.height * 0.8]} />
            <meshBasicMaterial map={streak} transparent opacity={k.opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
      <mesh position={[0, s.base / 2, 0]}>
        <cylinderGeometry args={[s.rBottom - 0.01, s.rBottom - 0.02, s.base, 64]} />
        <meshPhysicalMaterial color="#f6efe4" transparent opacity={0.35} roughness={0.05} clearcoat={1} envMapIntensity={2} depthWrite={false} />
      </mesh>
    </>
  );
};

/** Giọt đọng trên thành ngoài (vật lạnh). Seed cố định để render xác định. */
export const Condensation: React.FC<{ shape: VesselShape; count?: number; from?: number; to?: number; seed?: number }> = ({ shape: s, count = 420, from = 0.2, to, seed = 7 }) => {
  const mesh = useMemo(() => {
    const top = to ?? s.height * 0.92;
    const g = new THREE.SphereGeometry(1, 10, 8);
    const m = new THREE.MeshPhysicalMaterial({ color: "#ffffff", transmission: 1, roughness: 0, ior: 1.33, thickness: 0.02, clearcoat: 1 });
    const im = new THREE.InstancedMesh(g, m, count);
    const o = new THREE.Object3D();
    let st = seed;
    const rnd = () => (st = (st * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < count; i++) {
      const y = from + Math.pow(rnd(), 0.7) * (top - from);
      const a = rnd() * Math.PI * 2;
      const r = outerR(s, y) + 0.004;
      const sz = 0.006 + Math.pow(rnd(), 3) * 0.028;
      o.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      o.lookAt(0, y, 0);
      o.scale.set(sz, sz * (1.2 + rnd() * 0.6), sz * 0.45);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
    }
    return im;
  }, [s, count, from, to, seed]);
  return <primitive object={mesh} />;
};
