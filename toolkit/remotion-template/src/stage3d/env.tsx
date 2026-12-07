import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Môi trường phản chiếu (IBL) cho thuỷ tinh, kim loại, chất lỏng. Đặt một lần trong ThreeCanvas. */
export const StudioEnv: React.FC<{ intensity?: number }> = ({ intensity = 0.55 }) => {
  const { gl, scene } = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = intensity;
  }, [gl, scene, intensity]);
  return null;
};

/** Đặt camera theo frame: xoay quanh trục đứng (độ), khoảng cách, độ cao, điểm nhìn. Gọi trong ThreeCanvas. */
export const OrbitRig: React.FC<{ angle: number; dist: number; y: number; lookAt: [number, number, number] }> = ({ angle, dist, y, lookAt }) => {
  const { camera } = useThree();
  const a = THREE.MathUtils.degToRad(angle);
  camera.position.set(lookAt[0] + Math.sin(a) * dist, y, lookAt[2] + Math.cos(a) * dist);
  camera.lookAt(...lookAt);
  return null;
};
