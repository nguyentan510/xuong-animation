import React, { useMemo } from "react";
import { staticFile } from "remotion";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { LightSetup } from "../stage";
import type { AssetProps } from "../kit/asset-contract";

/**
 * Bộ nạp và chỉnh asset GLTF/GLB (core/11_3d-asset-pipeline.md).
 * Ba việc: (1) nạp, (2) chuẩn hoá tỉ lệ + gốc toạ độ, (3) đổi vật liệu cho hợp phong cách phim và ánh sáng cảnh.
 * Asset ngoài chỉ vào phim qua thư viện có thẻ nguồn (toolkit/library-assets/3d/<id>/asset.json, tools/asset3d.py).
 */

/** Tải một file .gltf/.glb từ public/ của phim. Cache theo đường dẫn (useLoader). Trả về scene gốc (chưa clone). */
export const useGltfScene = (src: string): THREE.Group => useLoader(GLTFLoader, staticFile(src)).scene;

export type Pivot = "bottom" | "center";
export type Fit = { /** cạnh dài nhất sau chuẩn hoá (đơn vị scene) */ size?: number; /** hoặc chiều cao sau chuẩn hoá */ height?: number; pivot?: Pivot };

/**
 * Chuẩn hoá: đưa tâm đáy (hoặc tâm khối) về (0,0,0) và co về kích thước mong muốn.
 * Asset ngoài mỗi cái một cỡ và một gốc toạ độ (Poly Haven theo mét, Kenney theo ô lưới): luôn chuẩn hoá trước khi đặt vào cảnh.
 * Trả về scale đã áp, để đặt prop theo kích thước thật của phim.
 */
export const fitObject = (root: THREE.Object3D, fit: Fit = {}): { scale: number; box: THREE.Box3 } => {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  const scale = fit.height ? fit.height / Math.max(size.y, 1e-6) : (fit.size ?? 1) / Math.max(size.x, size.y, size.z, 1e-6);
  const yOff = (fit.pivot ?? "bottom") === "bottom" ? box.min.y : centre.y;
  root.position.set(-centre.x * scale, -yOff * scale, -centre.z * scale);
  root.scale.setScalar(scale);
  return { scale, box };
};

export type GltfStyle =
  | { kind: "original"; /** nhân màu, "#fff" = giữ nguyên */ tint?: string; envIntensity?: number }
  | { kind: "toon"; /** số bậc đổ bóng 2–5 */ steps?: number; tint?: string; /** viền inverted hull; width = tỉ lệ chiều cao khung (0.004 ≈ 8 px ở 1920) */ outline?: { color: string; width: number } }
  | { kind: "clay"; color: string; roughness?: number }
  | { kind: "flat"; /** thay mọi màu bằng bảng màu, chọn theo thứ tự vật liệu */ palette: string[] };

const gradientMap = (steps: number) => {
  const data = new Uint8Array(steps);
  for (let i = 0; i < steps; i++) data[i] = Math.round(70 + (185 * i) / Math.max(1, steps - 1));
  const t = new THREE.DataTexture(data, steps, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
};

/** Màu trung bình của map (dùng cho clay/flat). Chạy ở trình duyệt khi texture đã nạp; không có ảnh thì trả về trắng. */
const averageColor = (m: THREE.MeshStandardMaterial): THREE.Color => {
  const img = m.map?.image as CanvasImageSource | undefined;
  if (!img || typeof document === "undefined") return m.color.clone();
  try {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 8;
    const g = cv.getContext("2d")!;
    g.drawImage(img, 0, 0, 8, 8);
    const d = g.getImageData(0, 0, 8, 8).data;
    let r = 0, gg = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4;
    return new THREE.Color().setRGB(r / n / 255, gg / n / 255, b / n / 255, THREE.SRGBColorSpace);
  } catch {
    return m.color.clone();
  }
};

/**
 * Áp kiểu vật liệu lên bản clone của asset (không đổi bản gốc trong cache).
 * original: giữ PBR của asset, chỉ chỉnh tông. toon: giữ texture màu, đổ bóng bậc thang (+ viền). clay: một màu mờ, nhìn như đất sét.
 * flat: tô theo bảng màu của phim. Vật liệu trong suốt (alphaMode BLEND) giữ nguyên độ trong.
 */
export const applyStyle = (root: THREE.Object3D, style: GltfStyle): THREE.Object3D => {
  const grad = style.kind === "toon" ? gradientMap(style.steps ?? 3) : null;
  const outlines: THREE.Mesh[] = [];
  let matIndex = 0;
  const cache = new Map<THREE.Material, THREE.Material>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const src = mesh.material as THREE.MeshStandardMaterial;
    if (!cache.has(src)) {
      let m: THREE.Material;
      if (style.kind === "original") {
        const c = src.clone();
        if (style.tint) c.color.multiply(new THREE.Color(style.tint));
        if (style.envIntensity !== undefined) c.envMapIntensity = style.envIntensity;
        m = c;
      } else if (style.kind === "toon") {
        m = new THREE.MeshToonMaterial({ map: src.map, color: style.tint ? src.color.clone().multiply(new THREE.Color(style.tint)) : src.color.clone(), gradientMap: grad!, transparent: src.transparent, opacity: src.opacity, side: src.side });
      } else if (style.kind === "clay") {
        m = new THREE.MeshStandardMaterial({ color: style.color, roughness: style.roughness ?? 0.85, metalness: 0, side: src.side });
      } else {
        const pal = style.palette;
        const col = pal.length ? pal[matIndex % pal.length] : "#" + averageColor(src).getHexString();
        m = new THREE.MeshToonMaterial({ color: col, gradientMap: gradientMap(2), side: src.side });
      }
      cache.set(src, m);
      matIndex++;
    }
    mesh.material = cache.get(src)!;
    mesh.castShadow = mesh.receiveShadow = true;
    if (style.kind === "toon" && style.outline) {
      const w = style.outline.width;
      const hull = new THREE.Mesh(
        mesh.geometry,
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          uniforms: { uC: { value: new THREE.Color(style.outline.color) }, uW: { value: w } },
          vertexShader: `uniform float uW; void main(){ vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.0); vec3 n = normalize(normalMatrix*normal); vec2 d = normalize((projectionMatrix*vec4(n,0.0)).xy); p.xy += d * uW * p.w; gl_Position = p; }`,
          fragmentShader: `uniform vec3 uC; void main(){ gl_FragColor = vec4(uC,1.0); }`,
        }),
      );
      outlines.push(hull);
      hull.userData.hullOf = mesh;
    }
  });
  // hull gắn làm con của mesh gốc để thừa hưởng transform
  outlines.forEach((h) => (h.userData.hullOf as THREE.Mesh).add(h));
  return root;
};

/**
 * Ánh sáng từ LightSetup của cảnh: key (hướng theo toạ độ 2D của key trong khung 1080x1920), fill (nền bán cầu), rim (ngược phía key).
 * Mục đích: asset 3D nhận cùng key/fill/rim với lớp SVG, nên không "dán" lên nền.
 * keyZ > 0: key ở phía camera (sáng mặt vật); keyZ < 0: ngược sáng.
 */
export const LightFromSetup: React.FC<{ light: LightSetup; frame?: { w: number; h: number }; keyZ?: number; intensity?: number; spread?: number; centerY?: number }> = ({
  light, frame = { w: 1080, h: 1920 }, keyZ = 4, intensity = 2, spread = 6, centerY = 1,
}) => {
  const kx = (light.key.x / frame.w - 0.5) * 2 * spread;
  const ky = (0.5 - light.key.y / frame.h) * 2 * spread + centerY;
  return (
    <>
      <directionalLight position={[kx, ky, keyZ]} intensity={intensity} color={light.key.color} />
      <directionalLight position={[-kx, ky * 0.6, -Math.abs(keyZ)]} intensity={intensity * 0.55} color={light.rim} />
      <hemisphereLight args={[light.key.color, light.fill, 0.45]} />
    </>
  );
};

/** Bóng tiếp xúc mềm dưới vật (blob), thay cho shadow map: rẻ và hợp phong cách minh hoạ. */
export const ContactShadow3D: React.FC<{ radius?: number; opacity?: number; y?: number; color?: string }> = ({ radius = 0.6, opacity = 0.35, y = 0.003, color = "#2A1608" }) => {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const g = cv.getContext("2d")!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.5, "rgba(255,255,255,.45)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
      <planeGeometry args={[radius * 2, radius * 2]} />
      <meshBasicMaterial map={tex} color={color} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
};

/** Trạng thái diễn của asset GLTF (tối thiểu): "idle" đứng yên, "spin" xoay quanh trục đứng theo progress, "float" bập bềnh. */
export type GltfState = "idle" | "spin" | "float";

/**
 * GltfAsset: asset GLTF theo Asset Contract. Nạp, chuẩn hoá, đổi vật liệu, diễn theo state/progress.
 * `src` đường dẫn trong public/ (copy từ toolkit/library-assets/3d/<id>/). Phải đặt trong ThreeCanvas.
 * detail 1: viền/outline tắt; 3: giữ nguyên texture gốc (original) nếu style không chỉ định.
 */
export const GltfAsset: React.FC<
  Partial<AssetProps<GltfState>> & {
    src: string;
    fit?: Fit;
    style?: GltfStyle;
    position?: [number, number, number];
    rotationY?: number;
    /** số vòng quay khi state = "spin" và progress chạy 0→1 */
    turns?: number;
  }
> = ({ src, fit = { height: 1 }, style, state = "idle", progress = 0, detail = 2, position = [0, 0, 0], rotationY = 0, turns = 1 }) => {
  const scene = useGltfScene(src);
  const eff: GltfStyle = style ?? (detail >= 3 ? { kind: "original" } : { kind: "toon", steps: 3, outline: detail === 2 ? { color: "#3A2012", width: 0.004 } : undefined });
  const obj = useMemo(() => {
    const clone = scene.clone(true);
    const holder = new THREE.Group();
    applyStyle(clone, eff);
    const inner = new THREE.Group();
    inner.add(clone);
    fitObject(clone, fit);
    holder.add(inner);
    return holder;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, JSON.stringify(fit), JSON.stringify(eff)]);
  const spin = state === "spin" ? progress * turns * Math.PI * 2 : 0;
  const bob = state === "float" ? Math.sin(progress * Math.PI * 2) * 0.03 : 0;
  return <primitive object={obj} position={[position[0], position[1] + bob, position[2]]} rotation={[0, rotationY + spin, 0]} />;
};
