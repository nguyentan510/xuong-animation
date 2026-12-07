# Changelog toolkit và khung XUONG ANIMATION

Semver: **MAJOR** đổi phá vỡ schema, Asset Contract hoặc API công cụ (phim đang chạy phải sửa); **MINOR** thêm công cụ, trường, gate tuỳ chọn; **PATCH** sửa lỗi, không đổi hợp đồng.
Mỗi phim khoá `status.json.toolkit_version` khi bắt đầu. Trong lúc làm phim chỉ được thêm, không sửa phá vỡ (nếu buộc phải sửa phá vỡ thì tăng MAJOR và đếm lại mức 3 của tiêu chí liên quan từ phim kế tiếp).
Đổi ảnh gốc golden frame (`toolkit/golden/`) chỉ khi thay đổi có chủ đích và phải ghi ở đây.

## 2.1.0 (2026-12-07, 3D Asset Pipeline)

### Thêm
- `src/stage3d/gltf.tsx`: `GltfAsset`, `useGltfScene`, `fitObject`, `applyStyle` (original/toon/clay/flat), `LightFromSetup`, `ContactShadow3D`.
- `tools/asset3d.py`: tìm, tải (Poly Haven CC0), đăng ký, kiểm asset 3D; `toolkit/asset-sources.json` (nguồn + giấy phép được phép); `toolkit/library-assets/3d/croissant/` (CC0).
- Composition `ExampleGltf3D`; 6 thẻ R5 mới (kho 53 công cụ, demo thật 53/53); `build_capabilities.py` nhận tool `.py` ở `tools/`.
- `core/11_3d-asset-pipeline.md`; nối vào M24 (ghi nguồn CC-BY) và Asset Contract, `asset-librarian`.

### Không phá vỡ
Chỉ thêm. Không đổi schema.

## 2.0.0 (2026-12-07, GĐ0)

Khung nâng cấp lên workflow 2. Phim cũ (`workflow: 1`) vẫn hợp lệ.

### Thêm
- Kho năng lực R1–R11: thẻ năng lực `toolkit/capabilities/r*.json` (47 công cụ), gom thành `toolkit/capabilities.json` bởi `tools/build_capabilities.py`; schema `capability.schema.json`.
- `ToolboxDemo` (Composition, folder Dev): demo Parallax, ParallaxLayer, shakeOffset, VerticalScale, SceneTransition, Subtitle, LightSetup, asset thư viện.
- Asset Contract: `src/kit/asset-contract.ts` (`AssetProps`, `cueProgress`); asset thư viện `src/library-assets/` (CafeHand, SeatedGuest, StreetVendor) và `toolkit/library-assets/index.json`, `rights.json`.
- `shots.json`: trường `tools` (kèm `why`) và `cues` (mốc từ). `assets.json`: `contract`, `states`, `reuse_of`.
- Gate G0 Concept (`concept.json`, `concept.schema.json`) và G2.5 Animatic; `status.json.workflow`, `toolkit_version`, metrics `rubric_avg`, `tool_usage`, `qa_auto`.
- Vai `story-editor`, `editor`, `asset-librarian` (`core/agents/08–10`).
- Rubric nội dung (`content_rubric`) và checklist cấu trúc kể chuyện bắt buộc ở G2.
- `tools/studio_check.py` (một lệnh kiểm), `tools/score.py` + `core/scorecard/` (điểm hệ thống tự tính), `tools/golden_frames.py` + `toolkit/golden/` (hồi quy khung mẫu).
- `tools/check_frames.py` phát hiện khung lỗi/nhấp nháy; `studio_check.py` thêm bước `frame_integrity`. Quy tắc render: không dùng `--browser-executable` với Chrome hệ thống, để Remotion dùng chrome-headless-shell (`npx remotion browser ensure`).
- `validate.py`: kiểm `tools` có trong kho và đúng nhóm; `cues` trỏ đúng câu/từ trong `words.json`; actor/action của cue khớp `states`; gate theo workflow.

### Đổi
- `core/02_workflow.md`: 8 gate cho workflow 2, bước Editor riêng (R9), `studio_check.py` thay cho chạy tay từng lệnh.
- `qa-report.schema.json`: thêm `scope` script/animatic, `content_rubric`, các `checks` mới; vai mới trong `owner`.

### Không phá vỡ
Mọi schema chỉ thêm trường tuỳ chọn; `validate.py` trên phim cà phê vẫn 0 lỗi.
