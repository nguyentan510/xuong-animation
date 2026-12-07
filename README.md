<div align="center">

# XUONG ANIMATION

**Xưởng Phim Hoạt Hình AI** · bộ khung để một đội agent làm phim giải thích ngắn bằng code

![License](https://img.shields.io/badge/license-MIT-lightgrey)
![Format](https://img.shields.io/badge/format-9%3A16%20·%201080p-black)
![Stack](https://img.shields.io/badge/stack-Remotion%20·%20TypeScript%20·%20Python-blue)
![Toolkit](https://img.shields.io/badge/toolkit-v2.1.0-green)
![Domains](https://img.shields.io/badge/domain%20packs-4-orange)
![Films](https://img.shields.io/badge/films-2%20đã%20duyệt%20G6-purple)

</div>

---

## Giới thiệu

Khung lõi (core framework) dạy agent **ý nghĩa và nhiệm vụ của từng lớp** trong một bộ phim. Nội dung và hình ảnh đến từ input (brief, domain pack) và khả năng sáng tạo của agent, không đến từ mẫu cứng. Dùng được cho nhiều lĩnh vực: ẩm thực, tài chính cá nhân, hạ tầng & địa lý, văn hoá & di sản.

> Quy ước ngôn ngữ: thuật ngữ kỹ thuật, tên vai, tên file, tên trường JSON viết tiếng Anh; mô tả viết tiếng Việt (xem [`core/03_glossary.md`](core/03_glossary.md)).

## Kiến trúc 4 tầng

```
┌──────────────────────────────────────────────┐
│  Domain packs   sự thật + giới hạn lĩnh vực  │
├──────────────────────────────────────────────┤
│  Layer Codex    12 lớp: cách nghĩ, không đáp án │
├──────────────────────────────────────────────┤
│  Core           workflow 8 gate, 10 vai, schema, QA │
├──────────────────────────────────────────────┤
│  Toolkit        Remotion template + công cụ  │
└──────────────────────────────────────────────┘
```

| Tầng | Thư mục | Nội dung |
| --- | --- | --- |
| **Core** | [`core/`](core) | Kiến trúc, workflow 8 gate, thuật ngữ, roadmap, checklist kỹ thuật, rubric QA, spec các vai ([`core/agents/`](core/agents)), JSON Schema ([`core/schemas/`](core/schemas)), scorecard |
| **Layer Codex** | [`codex/`](codex) | 12 trang lớp: intent, narrative, information, space, light, surface, atmosphere, motion-camera, typography, sound, rhythm, character. Đọc [`codex/00_how-to-use.md`](codex/00_how-to-use.md) trước |
| **Domain packs** | [`domains/`](domains) | `food`, `personal-finance`, `infrastructure-geography`, `culture-heritage`. Tạo gói mới từ [`domains/README.md`](domains/README.md) |
| **Toolkit** | [`toolkit/`](toolkit) | [`remotion-template/`](toolkit/remotion-template) (kit hình bám lời, `stage`, `library`, `character`, công cụ giọng/nhạc/soát lỗi), kho năng lực R1–R11, golden frame, [`tech-stack.md`](toolkit/tech-stack.md) |

## Bản đồ thư mục

| Thư mục | Vai trò |
| --- | --- |
| [`tools/`](tools) | Công cụ dòng lệnh: `validate.py`, `studio_check.py`, `score.py`, `golden_frames.py`, `build_capabilities.py`, `check_frames.py`, `asset3d.py` |
| [`templates/`](templates) | Khuôn phim mới (`templates/film`) và series bible |
| [`series/`](series) | Series bible, xem [`core/09_series.md`](core/09_series.md) |
| [`examples/`](examples) | Minh hoạ kỹ thuật, không phải quy ước |
| [`films/`](films) | Phim thật: `van-hoa-ca-phe-sai-gon`, `vi-sao-banh-xop-hay-dac` |

## Nguyên tắc

1. **Intent first.** Mỗi shot có `intent`: người xem cần hiểu, cảm thấy, làm gì.
2. **Layers with why.** Lớp nào được dùng phải ghi `why` nối về intent; lớp không dùng ghi lý do trong `skipped`.
3. **Codex dạy cách nghĩ, không cho đáp án.** Ví dụ trong Codex, preset trong toolkit và `examples/` chỉ để hiểu, không sao chép.
4. **Domain pack giữ sự thật và giới hạn** của lĩnh vực (nguồn tin cậy, điều không được nói).
5. **Nhân vật là tuỳ chọn**, chỉ khi brief yêu cầu (`characters: true`).
6. **Pattern là lựa chọn có lý do.** Ghi khi hợp và khi không hợp; học từ phim tham khảo qua reference study, không sao chép signature.
7. **QA chấm mức phục vụ intent** (rubric 0–3), không chấm số lớp.

## Bắt đầu

**Yêu cầu:** Node.js + npm, Python 3. Cài thêm gói giọng/nhạc theo [`toolkit/remotion-template/README.md`](toolkit/remotion-template/README.md).

### Làm phim mới

```bash
cp -r templates/film films/<film-slug>
# Showrunner: chọn domains/<slug>, điền brief.json (domain, characters, look…), trình G1
python3 tools/validate.py films/<film-slug>
```

Code Remotion: copy `toolkit/remotion-template/` vào `films/<film-slug>/remotion/` (trừ `src/content/`, đã có trong template phim), rồi:

```bash
cd films/<film-slug>/remotion
npm install
npx remotion studio
```

### Kiểm tra hệ thống

```bash
python3 tools/build_capabilities.py --check     # kho năng lực
python3 tools/validate.py films/<film-slug>      # data contract
python3 tools/studio_check.py films/<film-slug>  # một lệnh kiểm
```

### Thêm lĩnh vực mới

Copy khuôn trong [`domains/README.md`](domains/README.md) vào `domains/<slug>/README.md`, điền phạm vi, nguồn tin cậy, giới hạn, khán giả, từ vựng hình, bẫy hay gặp. Ghi `domain: "<slug>"` trong brief.

## Quy ước đặt tên

| Đối tượng | Quy ước |
| --- | --- |
| Thương hiệu | **XUONG ANIMATION** (Xưởng Phim Hoạt Hình AI) |
| Repo / package | `xuong-animation`, `xuong-animation-remotion-template` |
| Thư mục, file | chữ thường, ASCII, kebab-case; tài liệu có thứ tự: `NN_ten.md` |
| Slug phim | `films/<chu-de-khong-dau>/` |
| Golden frame | tên composition kebab-case + `-f<frame>` |
| Nội dung | tiếng Việt có dấu |
| Render final | không commit (xem `.gitignore`), đưa lên GitHub Releases |

## Tài liệu chính

| Đọc | Để |
| --- | --- |
| [`core/01_architecture.md`](core/01_architecture.md) | Hiểu kiến trúc |
| [`core/02_workflow.md`](core/02_workflow.md) | Quy trình 8 gate |
| [`core/07_qa-rubric.md`](core/07_qa-rubric.md) | Cách QA chấm điểm |
| [`core/10_capability-and-cues.md`](core/10_capability-and-cues.md) | Kho năng lực và cue sheet |
| [`core/11_3d-asset-pipeline.md`](core/11_3d-asset-pipeline.md) | Quy trình asset 3D |
| [`core/04_roadmap.md`](core/04_roadmap.md) | Lộ trình |
| [`toolkit/CHANGELOG.md`](toolkit/CHANGELOG.md) | Lịch sử thay đổi toolkit |

## Giấy phép

[MIT](LICENSE) © 2026 Nguyễn Tân
