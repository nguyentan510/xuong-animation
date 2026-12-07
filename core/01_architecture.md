# 01. Architecture

Nguyên lý: **intent first** (ý định trước), **content is data** (nội dung là dữ liệu), **visual follows voice** (hình bám lời), **one role, one owner per file** (mỗi file chỉ một vai được ghi).

## 4 tầng (tiers)

| Tầng | Thư mục | Vai trò | Tính chất |
| --- | --- | --- | --- |
| Core | `core/` | Vai, gate, data contract, schema, rubric QA | Ổn định, ít đổi, không phụ thuộc lĩnh vực |
| Layer Codex | `codex/` | Dạy agent ý nghĩa và nhiệm vụ của từng lớp (intent, space, light…) | Cách nghĩ, không phải giá trị để chọn |
| Domain packs | `domains/<slug>/` | Kiến thức, nguồn tin cậy, giới hạn, từ vựng hình riêng của một lĩnh vực | Cắm thêm, mỗi lĩnh vực một gói |
| Toolkit | `toolkit/` | Code Remotion, công cụ giọng, nhạc, soát lỗi | Dụng cụ tuỳ chọn, không phải luật |

Ví dụ minh hoạ nằm ở `examples/`. Không sao chép ví dụ thành quy ước.

Bổ trợ: `series/` (series bible: phần giữ và phần đổi qua các tập, `core/09_series.md`), `research/` trong Project files (phân tích phim tham khảo, `core/08_reference-study.md`).

Nội dung mỗi phim = **input** (brief, domain pack) + **sáng tạo của agent** (suy luận qua Codex). Core chỉ quy định cách làm việc và bàn giao, không quy định phim trông thế nào.

## 10 vai (roles)

| # | Role ID | Tên | Trách nhiệm chính | Gate do vai này trình |
| --- | --- | --- | --- | --- |
| 1 | `showrunner` | Showrunner | Nhận đề bài, nạp domain pack, viết `brief.json`, giữ `status.json`, kiểm tra độ mới (novelty), giới hạn rework | G1 Brief, G6 Final cut |
| 2 | `research-script` | Research & Script | Nghiên cứu có nguồn, kịch bản, `script.json`, `shots.json` (intent mỗi shot) | G2 Script |
| 3 | `art-director` | Art Director | Đề xuất 2–3 hướng hình khác nhau qua Codex, `style-guide.md`, `assets.json`; nhân vật chỉ khi brief yêu cầu | G3 Look development |
| 4 | `voice` | Voice | TTS từng câu, `vo.json` (số frame mỗi câu) | G4 Voice casting |
| 5 | `scene-motion` | Scene & Motion | Ghi `layers` + `why` cho mỗi shot, `scenes.json`, `scenes/*.tsx`, preview | G5 Opening scene |
| 6 | `sound-post` | Sound & Post | Nhạc theo timeline, SFX, mix, final render, loudness | — |
| 7 | `qa` | QA (independent) | Soát độc lập, chấm rubric từng lớp theo intent, ghi `qa-report.json`, không tự sửa | Điều kiện trước G5 và G6 |
| 8 | `story-editor` | Story Editor | Table read, chấm rubric nội dung trên kịch bản, gửi change request (không tự sửa script) | Điều kiện trước G2 |
| 9 | `editor` | Editor | Chỉnh nhịp, gaps, tail, transition, thứ tự trong `scenes.json` (không sửa nội dung shot) | G2.5 Animatic |
| 10 | `asset-librarian` | Asset Librarian | Quản thư viện asset dùng chung và sổ bản quyền (`library-assets/index.json`, `rights.json`) | Điều kiện trước G3 |

Người đặt hàng (`user`) là approver duy nhất của các gate (8 gate ở workflow 2, xem `02_workflow.md`).

## Luồng dữ liệu

```
user ──► showrunner (+ domains/<slug>) ──► brief.json                        [G1]
                          │
                          ▼
              research-script ──► beat-sheet.md, script.json, shots.json(intent)  [G2]
                 │                         │
                 ▼                         ▼
     art-director (song song)        voice (song song)
     2–3 hướng → style-guide.md      audio/vo/*.wav, vo.json                [G3] [G4]
     assets.json
                 └───────────┬─────────────┘
                             ▼
                 scene-motion ──► shots.json(layers, why), scenes.json, scenes/*.tsx  [G5]
                             ▼
                 sound-post ──► music, sfx, final.mp4, loudness
                             ▼
                 qa ──► qa-report.json (rubric) ──(fail → owner role)──► rework
                             ▼ (pass)
                 showrunner ──► user                                         [G6]
```

Chỉ `art-director` và `voice` chạy song song. `scene-motion` đợi `assets.json` (G3) và `vo.json` (G4).

## Data contracts (file bàn giao)

| File | Vị trí trong thư mục phim | Owner | Consumers | Schema |
| --- | --- | --- | --- | --- |
| `brief.json` | `./` | showrunner | tất cả | `core/schemas/brief.schema.json` |
| `status.json` | `./` | showrunner | tất cả | `status.schema.json` |
| `beat-sheet.md` | `./` | research-script | qa, user | (Markdown) |
| `script.json` | `remotion/src/content/` | research-script | voice, scene-motion, qa | `script.schema.json` |
| `shots.json` | `remotion/src/content/` | research-script (`id`, `lines`, `intent`, `visual`); scene-motion bổ sung `layers`, `skipped` | art-director, sound-post, qa | `shots.schema.json` |
| `style-guide.md` | `./` | art-director | scene-motion, qa | (Markdown) |
| `assets.json` | `remotion/src/content/` | art-director | scene-motion, qa | `assets.schema.json` |
| `vo.json` | `remotion/src/content/` | voice (sinh tự động) | scene-motion, sound-post | `vo.schema.json` |
| `words.json` | `remotion/src/content/` | sound-post (sinh bằng `word_timings.py`, khi `brief.subtitles`) | scene-motion, qa | (mốc từng từ: `text`, `startMs`, `endMs`) |
| `series/<slug>/bible.md` | gốc dự án | showrunner | mọi vai | (Markdown, `templates/series-bible.md`) |
| `scenes.json` | `remotion/src/content/` | scene-motion | sound-post, qa | `scenes.schema.json` |
| `qa/qa-report-<n>.json` | `qa/` | qa | showrunner, vai được giao issue | `qa-report.schema.json` |

Schema chỉ khoá phần cần cho bàn giao (ID, tham chiếu, thời lượng). Các trường sáng tạo (`layers`, `look`, `type` asset, `category` issue) là **mở**: agent tự đặt tên khi cần.

## Source of truth

- Câu lời: chỉ `script.json`.
- Thời lượng: chỉ `vo.json`. Cảnh dùng `scenePlan(id).at["03b"]`, không ghi frame tuyệt đối.
- Ý định của shot: `shots.json.intent`. Mọi lớp phải trả lời được "phục vụ intent thế nào" trong `why`.
- Trạng thái công việc: chỉ `status.json`.
- ID: line (`01a`), shot (`SH01`), scene (`S1-Hook`), asset (`kebab-case`), issue (`QA-001`).

## Phần tuỳ chọn

- **Nhân vật** (`codex/12_character.md`): chỉ khi `brief.characters = true`. Toolkit có rig 2D sẵn.
- **3D, AI image, lip-sync**: thêm `type` mới trong `assets.json` với `source` ghi rõ; contract các vai khác không đổi.
