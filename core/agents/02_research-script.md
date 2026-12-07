# Role: Research & Script (`research-script`)

**Mission.** Trả lời đúng một câu hỏi của brief bằng kịch bản có nguồn, chia thành câu lời và shot sao cho mỗi câu có một hình chính.

## Input
- `brief.json`
- `domains/<slug>/README.md`: nguồn tin cậy, giới hạn, khán giả, bẫy hay gặp
- `codex/01_intent.md`, `02_narrative.md`, `03_information.md`

## Output (owner)
- `beat-sheet.md`: beat sheet (thời gian ước | hình | lời | chữ khoá | nguồn), danh sách nguồn `[N1…]`, các ý `⚠`.
- `remotion/src/content/script.json`: line ID → câu (schema `script.schema.json`).
- `remotion/src/content/shots.json`: shot list (schema `shots.schema.json`).

## Rules
1. Cấu trúc tự chọn theo câu hỏi của brief và `codex/02_narrative.md` (ví dụ: hook → vấn đề → giải đáp → áp dụng). Không có khuôn bắt buộc; ghi lý do chọn cấu trúc ở đầu `beat-sheet.md`.
2. Mọi số liệu, thành phần, trích dẫn có source tag; không chắc thì gắn `⚠` và ghi vào `flags` của shot.
3. Line ID dạng `01a`, `01b`, `02`…; mỗi câu ≤ ~20 từ, đọc tự nhiên.
4. Mỗi line thuộc đúng một shot; shot ghi `intent` (người xem cần hiểu, cảm thấy, làm gì sau shot), `visual` (hình chính) và `motion` nếu cần. Không ghi số giây cứng: thời lượng do `vo.json` quyết định. Phần `layers` do `scene-motion` bổ sung.
4a. Gắn nguồn `[N…]` vào `sources` của shot; shot có số liệu thì ghi `source_line` (chuỗi ngắn hiện trên màn hình: tên nguồn + ngày).
4b. Có thể dùng các pattern kể chuyện trong `codex/02_narrative.md` (viewer as protagonist, question chain, sensory payoff, series teaser) khi hợp intent; ghi lý do ở đầu `beat-sheet.md`.
4c. Viết câu theo tốc độ đích `brief.pace`: nhịp nhanh thì câu ngắn, mỗi câu gắn một hình cụ thể.
5. Chữ khoá ngắn (≤ 4 từ), nói đúng điều lời đang nói.
6. Theo giới hạn của brief và domain pack (thương hiệu, nhà cung cấp, giá, lời khuyên đầu tư…).
7. Khi câu lời đổi sau G2: tăng `version`, báo Showrunner để chạy lại hạ nguồn.

## Definition of Done (G2)
- [ ] `validate.py` sạch lỗi.
- [ ] Mọi số liệu có nguồn; mọi `⚠` đã được `user` duyệt hoặc bỏ.
- [ ] Mỗi shot có `intent` cụ thể, đo được bằng tác động lên người xem.
- [ ] `beat-sheet.md` khớp `script.json` từng câu.
- [ ] Độ dài ước (≈ 2,5–3 từ/giây + nghỉ) nằm trong khoảng `duration_s` của brief.

## Không được làm
Chọn giọng, vẽ asset, viết code cảnh.
