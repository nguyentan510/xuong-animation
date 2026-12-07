import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { innerR, type VesselShape } from "./glass";

/**
 * LayeredLiquid: chất lỏng nhiều lớp trong một vật tròn xoay, có tham số để kể chuyện.
 * layers: từ đáy lên, mỗi lớp có màu và độ cao trên (y). mix 0→1 trộn các lớp thành `mixed` (khuấy, tan, hoà).
 * Màu tô bằng vertex color nên vẫn nhận ánh sáng và phản chiếu thật.
 */
export type LiquidLayer = { color: string; top: number };
export const LayeredLiquid: React.FC<{
  shape: VesselShape;
  layers: LiquidLayer[];
  /** độ cao mặt chất lỏng */
  level: number;
  /** 0 = tách lớp, 1 = đã trộn */
  mix?: number;
  mixed?: string;
  /** độ nhoè biên giữa hai lớp khi chưa trộn */
  edge?: number;
}> = ({ shape: s, layers, level, mix = 0, mixed, edge = 0.04 }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [new THREE.Vector2(0, s.base + 0.003)];
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const y = s.base + 0.003 + ((level - s.base) * i) / n;
      pts.push(new THREE.Vector2(innerR(s, y) - 0.006, y));
    }
    pts.push(new THREE.Vector2(0, level));
    const g = new THREE.LatheGeometry(pts, 96);
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    return g;
  }, [s, level]);
  const cols = useMemo(() => layers.map((l) => new THREE.Color(l.color)), [layers]);
  const mixCol = useMemo(() => (mixed ? new THREE.Color(mixed) : null), [mixed]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const col = geo.attributes.color as THREE.BufferAttribute;
  const c = new THREE.Color();
  const soft = edge + mix * 0.5;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const ang = Math.atan2(pos.getZ(i), pos.getX(i));
    const yy = y + Math.sin(ang * 3 + y * 9 + mix * 12) * 0.07 * Math.sin(mix * Math.PI);
    c.copy(cols[0]);
    for (let k = 1; k < layers.length; k++) {
      const b = layers[k - 1].top + mix * 0.3;
      c.lerp(cols[k], THREE.MathUtils.smoothstep(yy, b - soft, b + soft));
    }
    if (mixCol) c.lerp(mixCol, 0.8 * THREE.MathUtils.smoothstep(mix, 0.55, 1));
    col.setXYZ(i, c.r, c.g, c.b);
  }
  col.needsUpdate = true;
  return (
    <mesh geometry={geo} castShadow>
      <meshPhysicalMaterial vertexColors roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.2} sheen={0.4} sheenColor="#ffd9a8" />
    </mesh>
  );
};

/** Đá viên trong suốt (transmission): khúc xạ chất lỏng và nền phía sau. Bập bềnh theo frame. */
export type IceCube = { p: [number, number, number]; r: [number, number, number]; s: number };
export const IceCubes: React.FC<{ cubes: IceCube[]; frame: number; tint?: string; bob?: number }> = ({ cubes, frame, tint = "#d9b48a", bob = 0.012 }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 4, 0.14), []);
  return (
    <>
      {cubes.map((k, i) => (
        <mesh
          key={i}
          geometry={geo}
          scale={k.s}
          position={[k.p[0], k.p[1] + bob * Math.sin(frame / 14 + i * 1.9), k.p[2]]}
          rotation={[k.r[0] + 0.03 * Math.sin(frame / 20 + i), k.r[1] + frame * 0.002 * (i % 2 ? 1 : -1), k.r[2]]}
        >
          <meshPhysicalMaterial color="#fff4e4" transmission={1} thickness={0.7} roughness={0.1} ior={1.31} clearcoat={1} attenuationColor={tint} attenuationDistance={1.5} envMapIntensity={1.3} />
        </mesh>
      ))}
    </>
  );
};
