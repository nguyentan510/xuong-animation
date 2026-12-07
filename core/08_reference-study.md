# 08. Reference study

Cách học từ một phim tham khảo (của kênh khác, của đối thủ, của chính mình) mà không sao chép. Đầu ra là **pattern có lý do** đưa vào Codex, không phải bản làm lại.

## Khi nào làm
- `user` gửi phim tham khảo hoặc ghi vào `brief.references`.
- Trước khi mở một lĩnh vực hoặc một series mới.
- Sau mỗi phim của mình (tự soát), để rút bài học.

## Quy trình

1. **Thu thập.** Lưu file và thông tin gốc vào `research/<slug>/`: link, kênh, ngày đăng, ai gửi. Ghi rõ tác giả thật nếu watermark khác kênh.
2. **Đo** bằng công cụ, không đoán:
   - Thông số: `ffprobe` (độ dài, khung, fps).
   - Độ to: `ffmpeg -af ebur128` (LUFS tích hợp), `silencedetect` (chỗ im lặng, có nhạc nền hay không).
   - Nhịp hình: `ffmpeg -vf "select='gt(scene,0.3)'"` (điểm đổi cảnh), contact sheet mỗi 1–2 giây.
   - Lời: `faster-whisper` có mốc từng từ → số âm tiết/giây, câu hỏi, cách xưng hô.
3. **Ghi theo lớp Codex**: với mỗi lớp (narrative, information, space, light, motion-camera, typography, sound, rhythm, character…) ghi điều thấy được.
4. **Đánh dấu độ chắc chắn**: `[QS]` quan sát hoặc đo trực tiếp; `[SL]` suy luận, chưa kiểm chứng. Không đưa `[SL]` thành quy tắc.
5. **Rút pattern.** Mỗi pattern có: tên (tiếng Anh) + mô tả tiếng Việt, làm gì cho người xem, hợp khi, không hợp khi. Thêm vào mục **Patterns** của trang Codex tương ứng.
6. **Tách phần signature.** Những gì là bản sắc của kênh gốc (tên format, câu mở đặc trưng, linh vật, màu, font, giọng) ghi riêng là "không dùng lại". Chỉ học nguyên lý phía sau.
7. **Đối chiếu khung.** Liệt kê gap: điều phim tham khảo làm được mà khung chưa có (Codex, schema, toolkit, domain pack). Đề xuất cập nhật, `user` duyệt.

## Giới hạn
- Không tải lại, đăng lại, cắt ghép nội dung của phim tham khảo vào phim của mình.
- Không mô phỏng giọng, nhân vật, tên series, câu khẩu hiệu của kênh khác.
- Số liệu trong phim tham khảo không phải nguồn: muốn dùng thì tìm nguồn gốc theo domain pack.

## Mẫu báo cáo

```
# Reference: <tên phim>  (research/<slug>/analysis.md)
Nguồn, tác giả, ngày · Giới hạn của phân tích
1. Thông số [QS]
2. Cấu trúc kịch bản (bảng thời điểm | nhịp | nội dung)
3–8. Theo lớp: hình, máy quay, chữ, âm thanh, nhịp, nhân vật  ([QS]/[SL])
9. Pattern đề xuất cho Codex (tên | làm gì | hợp khi | không hợp khi)
10. Signature không dùng lại
11. Gap của khung + đề xuất
```

Ví dụ đã làm: `research/uadauravn/phan-tich-ham-hai-van.md` (phim về hầm đường bộ), đã đưa vào Codex ngày 06/12/2026.
