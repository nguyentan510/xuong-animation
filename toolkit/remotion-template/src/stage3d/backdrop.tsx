import React from "react";
import { staticFile } from "remotion";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";

/**
 * BakedCard: một lớp nền SVG đã bake ra PNG (xem tools/bake_backdrop.py), đặt thành tấm phẳng trong không gian 3D.
 * Được camera 3D tạo parallax thật và được vật thuỷ tinh khúc xạ (transmission chỉ thấy vật opaque: dùng alphaTest, không dùng transparent).
 * Kích thước tự tính để phủ khung khi nhìn từ camera đặt ở `camDist` phía trước gốc toạ độ.
 */
export const BakedCard: React.FC<{
  /** đường dẫn trong public/, ví dụ "stage3d/houses.png" */
  src: string;
  /** vị trí z của tấm (âm = phía sau vật) */
  z: number;
  /** khoảng cách camera tới gốc toạ độ theo trục z */
  camDist: number;
  /** góc nhìn dọc của camera (độ) */
  fov: number;
  /** độ cao tầm mắt camera */
  eyeY: number;
  /** hàng pixel trong ảnh (0–1 theo chiều cao) đặt ngang tầm mắt, ví dụ mép đường */
  horizon?: number;
  /** phủ dư so với khung để camera xoay/dịch không lộ mép */
  margin?: number;
  /** tỉ lệ rộng/cao của ảnh */
  aspect?: number;
  /** ngưỡng alpha; 0 cho lớp kín (trời) */
  cut?: number;
}> = ({ src, z, camDist, fov, eyeY, horizon = 0.5, margin = 1.6, aspect = 9 / 16, cut = 0.5 }) => {
  const tex = useLoader(THREE.TextureLoader, staticFile(src));
  tex.colorSpace = THREE.SRGBColorSpace;
  const d = camDist - z;
  const h = 2 * d * Math.tan(((fov / 2) * Math.PI) / 180) * margin;
  const y = eyeY + (horizon - 0.5) * h;
  return (
    <mesh position={[0, y, z]}>
      <planeGeometry args={[h * aspect, h]} />
      <meshBasicMaterial map={tex} alphaTest={cut} toneMapped={false} />
    </mesh>
  );
};
