# 10. Kho năng lực, Asset Contract và luồng diễn

Framework quy định **cách xếp công cụ, cách bàn giao và cách kiểm**. Dùng công cụ nào cho shot nào do agent chọn theo `intent`, và ghi `tools` kèm `why` trong `shots.json`.

## Lớp 1 · Kho năng lực (Capability Library)

Công cụ xếp theo **năng lực**, không theo phim hay nguồn gốc code. 11 nhóm:

| Nhóm | Năng lực | Layer chính |
| --- | --- | --- |
| R1 Draw | Tạo hình: path, nét (roughjs), chất liệu, texture | surface |
| R2 World | Không gian nhiều lớp, độ sâu, bake | space |
| R3 Light | Nguồn sáng, tông theo chương, bóng | light |
| R4 Atmosphere | Hơi, bụi, hạt, bokeh | atmosphere |
| R5 Hero 3D | Thuỷ tinh, chất lỏng, đá, camera xoay quanh vật; nạp và chỉnh asset GLTF có giấy phép (`core/11_3d-asset-pipeline.md`) | surface, light |
| R6 Cast | Nhân vật, linh vật, tay, prop có trạng thái | character |
| R7 Motion | Máy quay, vẽ dần nét, biến hình, rung | motion-camera |
| R8 Type & Info | Phụ đề, chữ nhấn, nguồn, sơ đồ, số liệu | typography, information |
| R9 Edit | Mốc thời gian, cắt, chuyển cảnh, nhịp | rhythm |
| R10 Audio | Giọng, nhạc, SFX, mix | sound |
| R11 Preview & Check | Xem nhanh, chụp khung, contact sheet | (kiểm) |

roughjs thuộc **R1**. Không chỉ cho phim vẽ tay: trong phim vector vẫn dùng cho lớp chú thích (khoanh, gạch chân, mũi tên, sơ đồ phác, chuyển cảnh phác rồi tô). Seed cố định nên nét không đổi giữa các lần render.

**Thẻ năng lực** mỗi công cụ nằm ở `toolkit/capabilities/R*.json` (schema `core/schemas/capability.schema.json`): `name`, `group`, `path`, `does`, `fits`, `avoid`, `layers`, `cost`, `demo` (tên Composition trong Studio), `combos`. Chạy `python3 tools/build_capabilities.py` để kiểm thẻ với code (tên export có thật, `demo` là Composition thật, tên công cụ xuất hiện trong file demo) và gom thành `toolkit/capabilities.json`. Agent đọc `capabilities.json` một lần để biết kho có gì.

Công cụ mới vào toolkit chỉ hợp lệ khi có thẻ và có demo. Script cảnh báo công cụ export trong `library/`, `stage/`, `stage3d/`, `character/` mà chưa có thẻ.

## Lớp 2 · Asset Contract

Asset diễn được (bối cảnh, prop, nhân vật) là component nhận tham số, không phải hình vẽ cứng. Kiểu chung: `toolkit/remotion-template/src/kit/asset-contract.ts` (`AssetProps`).

| Tham số | Ý nghĩa |
| --- | --- |
| `state` | Trạng thái riêng (ly: mức sữa; nhân vật: pose, biểu cảm) |
| `progress` | Tiến độ một hành động, 0–1 |
| `light` | `LightSetup` của cảnh |
| `detail` | Mức chi tiết 1–3 (cùng khái niệm ở G3) |
| `seed` | Ngẫu nhiên xác định |
| `era` / `time` | Thời đại, giờ trong ngày (nếu có) |

Trong `assets.json`: `contract: true` và `states: [...]` liệt kê state asset hỗ trợ; `reuse_of` trỏ asset trong thư viện chung `toolkit/library-assets/`. `validate.py` kiểm `cues[].action` có nằm trong `states` của actor.

Asset 3D ngoài (GLTF/GLB) phải có thẻ nguồn và giấy phép (`toolkit/asset-sources.json`, `rights.json`), xem `core/11_3d-asset-pipeline.md`.

## Lớp 3 · Luồng diễn: kịch bản → cue sheet → editor

1. `research-script`: `script.json` (lời), `shots.json` (`intent`).
2. `scene-motion` lập **cue sheet** trong `shots.json[].cues`: mỗi cue gắn một hành động vào một từ, lấy mốc từ `words.json`.
   `{ "at": "05b:sữa", "actor": "ly-sua-da", "action": "pour", "tools": ["R6","R7"], "sfx": "liquid-slosh.wav" }`
   `at` = `<mã câu>:<từ>` (thêm `#2` cho lần xuất hiện thứ hai). `words.json` dùng cho cả phụ đề lẫn diễn.
3. `art-director`: chuẩn bị asset theo Asset Contract, `LightSetup` từng chương.
4. `scene-motion`: dựng shot từ cue sheet, chọn công cụ R1–R8, ghi `layers`, `tools` (kèm `why`).
5. `editor`: chỉ sửa nhịp trong R9 (điểm cắt, chuyển cảnh, khoảng nghỉ, độ dài giữ hình; `scenes.json`). Không sửa nội dung shot. Đọc `codex/11_rhythm.md`.
6. `sound-post`: SFX gắn cùng mốc cue (`cues[].sfx`) nên tiếng và hình khớp.

## Kiểm tự động

| Điều kiện | Công cụ |
| --- | --- |
| Thẻ năng lực khớp code, demo thật | `tools/build_capabilities.py --check` |
| `tools[].name` có trong kho, đúng nhóm | `validate.py` |
| `cues[].at` trỏ đúng câu và từ có thật trong `words.json` | `validate.py` |
| Actor và action của cue có trong `assets.json` (`states`) | `validate.py` |
| Thống kê dùng kho theo nhóm sau mỗi phim | `studio_check.py` → `status.json.metrics.tool_usage` |

Nhóm chưa bao giờ được dùng qua nhiều phim thì xem lại thẻ năng lực hoặc Codex, không ép agent dùng.
