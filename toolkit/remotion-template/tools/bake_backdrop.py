#!/usr/bin/env python3
"""Làm mờ các lớp nền SVG đã bake (PNG) để dùng làm BakedCard trong cảnh 3D (src/stage3d).

Mờ theo độ sâu thay cho DOF (cảnh 3D không có lớp DOF như Stage). Lớp càng xa càng mờ.
Blur trên alpha premultiplied để mép lớp không bị viền tối.

Ví dụ:
  npx remotion still bake-corner-houses public/bake/houses.png     # bake lớp SVG ra PNG trước
  python3 tools/bake_backdrop.py public/bake/sky.png:10 public/bake/houses.png:6 public/bake/sidewalk.png:3 --out public/stage3d
"""
import argparse
import os

from PIL import Image, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument("layers", nargs="+", help="đường dẫn PNG:bán kính blur (px)")
ap.add_argument("--out", required=True, help="thư mục ghi PNG đã làm mờ")
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
for spec in a.layers:
    path, _, r = spec.rpartition(":")
    if not path:
        path, r = spec, "0"
    im = Image.open(path).convert("RGBA")
    if float(r) > 0:
        im = im.convert("RGBa").filter(ImageFilter.GaussianBlur(float(r))).convert("RGBA")
    dst = os.path.join(a.out, os.path.basename(path))
    im.save(dst)
    print(f"{dst}  blur={r}")
