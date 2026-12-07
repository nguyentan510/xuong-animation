# XUONG ANIMATION (Xưởng Phim Hoạt Hình AI)

Bộ khung lõi (core framework) để một đội agent làm phim giải thích ngắn cho **nhiều lĩnh vực**. Khung dạy agent **ý nghĩa và nhiệm vụ của từng lớp** trong phim; nội dung và hình ảnh đến từ input (brief, domain pack) và khả năng sáng tạo của agent, không đến từ mẫu cứng.

Quy ước ngôn ngữ: thuật ngữ kỹ thuật, tên vai, tên file, tên trường JSON viết tiếng Anh; mô tả viết tiếng Việt (`core/03_glossary.md`).

## 4 tầng

| Tầng | Thư mục | Nội dung |
| --- | --- | --- |
| Core | `core/` | Kiến trúc, workflow 6 gate, thuật ngữ, roadmap, checklist kỹ thuật, rubric QA, spec 7 vai (`core/agents/`), JSON Schema (`core/schemas/`) |
| Layer Codex | `codex/` | 12 trang lớp: intent, narrative, information, space, light, surface, atmosphere, motion-camera, typography, sound, rhythm, character. Đọc `codex/00_how-to-use.md` trước |
| Domain packs | `domains/` | Gói lĩnh vực: `food`, `personal-finance`, `infrastructure-geography`. Tạo gói mới từ `domains/README.md` |
| Toolkit | `toolkit/` | `remotion-template/` (kit hình bám lời, `stage`, `library`, `character`, công cụ giọng/nhạc/soát lỗi), `tech-stack.md` |

Khác: `series/` (series bible, `core/09_series.md`), `core/08_reference-study.md` (học từ phim tham khảo), `templates/film/` (thư mục mẫu cho phim mới), `tools/validate.py` (kiểm data contract), `examples/` (minh hoạ, không phải quy ước), `films/` (phim thật).

## Quy ước đặt tên

- Tên thương hiệu: **XUONG ANIMATION** (Xưởng Phim Hoạt Hình AI). Slug repo/package: `xuong-animation`.
- Thư mục và file: chữ thường, ASCII, kebab-case; tài liệu có thứ tự dùng `NN_ten.md`. Nội dung tiếng Việt có dấu.
- Slug phim: `films/<chu-de-khong-dau>/`. Render final không commit (xem `.gitignore`), đưa lên GitHub Releases.
- Ảnh golden đặt tên theo composition (kebab-case) + `-f<frame>`.

## Nguyên tắc

1. **Intent first.** Mỗi shot có `intent`: người xem cần hiểu, cảm thấy, làm gì.
2. **Layers with why.** Lớp nào được dùng phải ghi `why` nối về intent; lớp không dùng ghi lý do trong `skipped`.
3. **Codex dạy cách nghĩ, không cho đáp án.** Ví dụ trong Codex, preset trong toolkit và `examples/` chỉ để hiểu, không sao chép.
4. **Domain pack giữ sự thật và giới hạn** của lĩnh vực (nguồn tin cậy, điều không được nói).
5. **Nhân vật là tuỳ chọn**, chỉ khi brief yêu cầu (`characters: true`).
6. **Pattern là lựa chọn có lý do.** Mục Patterns trong Codex ghi cách làm hiệu quả kèm khi hợp và khi không hợp; học từ phim tham khảo qua reference study, không sao chép signature.
7. **QA chấm mức phục vụ intent** (rubric 0–3), không chấm số lớp.

## Bắt đầu một phim mới

```bash
cp -r templates/film films/<film-slug>
# Showrunner: chọn domains/<slug>, điền brief.json (domain, characters, look…), trình G1
python3 tools/validate.py films/<film-slug>
```

Code Remotion: copy `toolkit/remotion-template/` vào `films/<film-slug>/remotion/` (trừ `src/content/`, đã có trong template phim), rồi `npm install`. Xem `toolkit/remotion-template/README.md`.

## Thêm lĩnh vực mới

Copy khuôn trong `domains/README.md` vào `domains/<slug>/README.md`, điền phạm vi, nguồn tin cậy, giới hạn, khán giả, từ vựng hình, bẫy hay gặp. Ghi `domain: "<slug>"` trong brief.

## Liên quan

- Skill `video-giai-thich-bang-code` vẫn là cẩm nang kỹ thuật dựng phim.
- Claude Doc "Kiểm định mô hình 5 agent – XUONG ANIMATION" và bản đề xuất bộ khung 4 tầng.
- Hạng mục chi phí nằm ngoài phạm vi dự án.
