# Layer Codex: cách dùng

Codex dạy agent **ý nghĩa và nhiệm vụ của từng lớp** trong một bộ phim, để agent tự suy luận ra lựa chọn phù hợp với brief. Codex không phải danh sách giá trị để chọn, cũng không phải mẫu để sao chép.

## Nguyên tắc đọc

1. **Intent trước, lớp sau.** Mọi quyết định ở các lớp phải phục vụ `intent` của shot (`01_intent.md`).
2. **Lớp là câu hỏi, không phải ô phải điền.** Shot không cần dùng mọi lớp. Lớp không dùng thì ghi vào `skipped` kèm lý do.
3. **Ví dụ là để hiểu cách nghĩ.** Mỗi trang có ví dụ từ ít nhất 3 lĩnh vực khác nhau. Không sao chép bối cảnh, màu, bố cục của ví dụ sang phim thật.
4. **Ràng buộc đến từ brief và domain pack**, không đến từ Codex.
5. **Học từ phim tham khảo qua `core/08_reference-study.md`**: rút ra pattern có lý do, không sao chép bản sắc.
6. **Thiếu lớp thì thêm.** Tên lớp trong `shots.json` là mở. Lớp mới dùng nhiều lần thì đề xuất thêm trang Codex.

## Khuôn mỗi trang

| Mục | Câu hỏi nó trả lời |
| --- | --- |
| Purpose | Lớp này tồn tại để làm gì cho người xem |
| Questions | Agent tự hỏi gì trước khi quyết |
| Levers | Những gì điều chỉnh được (không giới hạn giá trị) |
| Signals | Dấu hiệu làm tốt, dấu hiệu thất bại, mô tả bằng tác động lên người xem |
| Anti-patterns | Lỗi hay gặp |
| Interplay | Lớp này ảnh hưởng lớp nào |
| Examples | Ví dụ từ 3 lĩnh vực, minh hoạ cách nghĩ |
| Patterns | Cách làm đã thấy hiệu quả (từ phim tham khảo), kèm khi hợp và khi không hợp. Là lựa chọn, không phải khuôn |
| In the toolkit | Dụng cụ có sẵn hỗ trợ lớp này (tuỳ chọn dùng) |

## Danh sách lớp

| # | Slug | Lớp | Nhiệm vụ | Thường dùng |
| --- | --- | --- | --- | --- |
| 01 | `intent` | Intent | Người xem cần hiểu, cảm thấy, làm gì sau shot | Luôn |
| 02 | `narrative` | Narrative | Dẫn dắt: câu hỏi, căng thẳng, giải đáp | Luôn |
| 03 | `information` | Information | Sự thật, số liệu, nguồn | Luôn |
| 04 | `space` | Space | Bố cục và chiều sâu, mắt nhìn vào đâu | Luôn |
| 05 | `light` | Light | Tạo khối, dẫn mắt, tâm trạng, thời điểm | Luôn |
| 06 | `surface` | Surface | Chất liệu: vật làm bằng gì, đáng tin đến đâu | Theo shot |
| 07 | `atmosphere` | Atmosphere | Không khí, nhiệt độ, cảm giác có thật | Theo shot |
| 08 | `motion-camera` | Motion & camera | Chuyển động đúng chức năng, máy quay kể chuyện | Luôn |
| 09 | `typography` | Typography | Chữ trên màn hình | Theo shot |
| 10 | `sound` | Sound | Giọng, nhạc, tiếng động | Luôn |
| 11 | `rhythm` | Rhythm | Nhịp cắt, nghỉ, thời gian để hiểu | Luôn |
| 12 | `character` | Character | Người hoặc linh vật mang cảm xúc | Chỉ khi brief yêu cầu |
| 13 | `layout-ux` | Layout & UX | Hàng rào bố cục: safe area, lề, thẻ, cỡ chữ, font, tương phản, 9:16 và 16:9 | Luôn (xuyên suốt, soát bằng `tools/check_layout.py`) |

## Ghi vào shots.json

```json
"intent": "Người xem nhận ra tiền để yên cũng đang mất giá trị",
"layers": {
  "space":  { "role": "...", "content": "...", "why": "..." },
  "light":  { "role": "...", "content": "...", "why": "..." }
},
"skipped": { "character": "brief không yêu cầu" }
```

QA chấm từng lớp theo intent bằng `core/07_qa-rubric.md`.
