# Mẫu bánh bông lan 3D (6 giây)

Ví dụ hướng lai: bánh 3D (`src/stage3d` của toolkit + code riêng) trên nền bếp vẽ SVG rồi bake.

- `bong-lan-mau.mp4`: 1080x1920, 30 fps, có nhạc nền và SFX.
- `src/BongLanBackdrop.tsx`: nền SVG 2 lớp (tường + cửa sổ, kệ hũ bột). Bake bằng Still `bake-bl-wall`, `bake-bl-shelf`, rồi `tools/bake_backdrop.py public/bake/bl-wall.png:7 public/bake/bl-shelf.png:4 --out public/stage3d-bl`.
- `src/BongLan.tsx`: ổ bánh tròn xoay (vỏ vàng nâu, ruột xốp vẽ bằng canvas), miếng bánh trượt ra, đường bột rơi, hơi ấm SVG, chữ.

Nhịp: 0–2 s ổ bánh nguyên · 2.3–4 s miếng bánh trượt ra lộ ruột · 4.3–6 s rắc đường bột, hơi ấm.
Là ví dụ minh hoạ, không phải mẫu bắt buộc. Render: `--gl=swangle`, khoảng 2 giây/khung.
