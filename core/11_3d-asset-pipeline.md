# 11. 3D Asset Pipeline: tìm, tải, chỉnh asset GLTF

Mục tiêu: dùng được model 3D có sẵn (GLTF/GLB) cho vật anh hùng mà không vi phạm giấy phép, và chỉnh cho hợp phong cách phim. Vật chỉ cần thuỷ tinh, chất lỏng, đá vẫn dựng bằng code (`GlassShell`, `LayeredLiquid`, `IceCubes`). Dùng pipeline này khi vật có hình dạng phức tạp khó dựng tay (bánh, trái cây, đồ gỗ, container). Thuộc nhóm R5 Hero 3D.

## 1. Nguồn và giấy phép

Danh mục máy đọc được: `toolkit/asset-sources.json`. Xem nhanh: `python3 tools/asset3d.py sources`.

| Nguồn | Giấy phép | Tải tự động | Dùng cho |
| --- | --- | --- | --- |
| Poly Haven | CC0 | Có (`asset3d.py fetch`) | Prop scan thật, texture PBR, kích thước theo mét |
| Kenney | CC0 | Không (tải tay, `register`) | Bộ low-poly đồng bộ, hợp toon |
| Quaternius | CC0 | Không | Nhân vật, cây, xe low-poly (kiểm giấy phép từng gói) |
| Sketchfab (lọc) | CC0 hoặc CC-BY theo model | Không | Mô hình đặc thù khó tìm |
| Khronos Sample Assets | Theo từng model | Không | Chỉ để thử bộ nạp |

Luật:
1. Chỉ `CC0-1.0` và `CC-BY-4.0` (`allowed_licenses`). CC-BY-NC, CC-BY-ND, editorial, model trích từ phim/game/thương hiệu: không dùng.
2. CC0 không bắt buộc ghi nguồn, nhưng vẫn ghi vào `rights.json`.
3. CC-BY bắt buộc ghi tác giả trên màn hình bằng `SourceLine` hoặc màn credit cuối phim (M24.C1). `asset3d.py check` báo lỗi nếu `attribution_required` mà thiếu `credit_line`.
4. Nguồn khác ngoài bảng: ghi lại giấy phép gốc (chụp trang hoặc link), hỏi người dùng trước khi thêm vào `asset-sources.json`.
5. Asset 3D không tên thương hiệu, không logo thật trên texture. Ghi rõ trong `notes` nếu đã sửa texture.

## 2. Quy trình

```
python3 tools/asset3d.py search croissant --cat food     # tìm
python3 tools/asset3d.py info croissant                  # kích thước thật, tác giả
python3 tools/asset3d.py fetch croissant --film SLUG     # tải, kiểm md5, ghi asset.json + rights.json
python3 tools/asset3d.py check                           # kiểm nguồn, giấy phép, file đủ
```

1. `fetch` ghi vào `toolkit/library-assets/3d/<id>/` (gltf, bin, texture, `asset.json`). Dòng tương ứng thêm vào `toolkit/library-assets/rights.json` (`kind: "3d-model"`).
2. Copy thư mục asset sang `public/library-3d/<id>/` của phim (Remotion chỉ đọc `public/`).
3. Trong scene: `<GltfAsset src="library-3d/<id>/<file>.gltf" ... />` đặt trong `ThreeCanvas`.
4. Khai trong `assets.json` của phim: `source` = id nguồn (`polyhaven`, `kenney`...), `license`, `credit` (nếu CC-BY), `contract: true`, `states: ["idle","spin","float"]`, `path` trỏ tới file. `asset-librarian` đưa vào `index.json` khi đã `approved`.
5. Nguồn tải tay (Kenney...): giải nén vào thư mục riêng, rồi `python3 tools/asset3d.py register DIR --id ID --source URL --license CC0-1.0`.

Tải file lạ: để trong thư mục riêng, không chạy script từ đó. `asset3d.py` chỉ ghi file dữ liệu (gltf, bin, ảnh), không chạy gì từ asset.

## 3. Chỉnh asset cho hợp phim (`src/stage3d/gltf.tsx`)

| Việc | Công cụ | Ghi chú |
| --- | --- | --- |
| Nạp | `useGltfScene(src)` | Cache theo đường dẫn; clone trước khi chỉnh |
| Tỉ lệ + gốc toạ độ | `fitObject(root, {size \| height, pivot})` | Luôn chạy trước khi đặt: mỗi nguồn một cỡ, một gốc |
| Vật liệu | `applyStyle(root, style)` | `original` (giữ PBR, chỉnh tông), `toon` (bậc thang + viền), `clay`, `flat` (theo palette phim) |
| Ánh sáng | `LightFromSetup` | Key/fill/rim 3D lấy từ cùng `LightSetup` với `Grade`, nên không bị dán lên nền SVG |
| Chạm đất | `ContactShadow3D` | Bóng mềm dưới vật |
| Diễn | `GltfAsset` `state`, `progress` | `idle`, `spin`, `float`, theo Asset Contract |

Chọn style theo nền: nền SVG minh hoạ phẳng thì dùng `toon` (steps 3, viền `outline`), tint về tông phim. Nền ảnh hoặc cận cảnh thức ăn thật thì `original`. `detail` của Asset Contract: 1 không viền, 2 toon + viền, 3 giữ texture gốc.

Giới hạn đã biết:
- Chi phí khoảng 2 giây/khung ở 1080x1920 với `--gl=swangle`; render với `--concurrency=2`, concurrency cao có thể quá giờ chờ nạp trang.
- Viền toon dùng inverted hull: model có mặt nhọn mỏng hoặc geometry lỗi sẽ có viền đứt.
- `GltfAsset` chưa phát animation nhúng trong file (skeletal). Thêm khi có phim cần.
- Texture 1k là mặc định (`--res`). Cận cảnh dùng 2k.

## 4. Nối với Rights & Ethics và Asset Contract

- **M24.C1 Ghi nguồn trên màn hình**: mọi asset CC-BY phải lên màn hình. `qa` đối chiếu `rights.json` với `SourceLine`/credit cuối trước gate cuối.
- **Asset Contract** (`core/10_capability-and-cues.md`): `GltfAsset` nhận `state`, `progress`, `light`, `detail`. Asset 3D vào thư viện chung theo đúng luật của `asset-librarian`.
- `asset-librarian` kiểm `python3 tools/asset3d.py check` trước khi duyệt asset 3D vào `index.json`.

## 5. Demo

`ExampleGltf3D` (Composition, folder Dev): cùng một croissant Poly Haven (CC0), trái giữ PBR gốc, phải toon + viền, trên nền SVG bake của `ExampleHero3D`. Render: `npx remotion render src/index.ts ExampleGltf3D out/gltf-demo.mp4 --gl=swangle --concurrency=2`.
