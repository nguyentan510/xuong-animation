# 09. Series format

Một series là nhiều tập dùng chung một **format**. Format giúp người xem nhận ra kênh và quay lại; nhưng nếu mọi thứ đều giống nhau thì phim thành máy móc. Khung giải quyết bằng cách tách rõ phần **signature** (giữ) và phần **variable** (phải đổi mỗi tập).

## Series bible

Mỗi series có `series/<slug>/bible.md` (khuôn: `templates/series-bible.md`), do `showrunner` giữ, `user` duyệt khi mở series.

| Phần | Nội dung | Ví dụ loại thành phần (không phải đáp án) |
| --- | --- | --- |
| Promise | Series hứa gì với người xem, một câu | "Giải thích vì sao một công trình quen thuộc lại tồn tại" |
| Audience | Người xem chung của series | |
| Signature | 3–5 thành phần giữ qua mọi tập, mỗi cái có why | Cấu trúc câu hook, kiểu phụ đề, linh vật, cách kết, teaser tập sau |
| Variable | Những gì phải đổi theo từng đề tài | Không gian, ánh sáng, ẩn dụ hình, nhịp từng đoạn, nhạc |
| Domain | Gói lĩnh vực mặc định (nếu có) | |
| Episodes | Bảng tập: số, đề tài, film slug, trạng thái, bài học | |

## Luật

1. Brief của tập ghi `series: { slug, episode, next }`. `validate.py` báo lỗi nếu chưa có bible.
2. Signature được miễn novelty check. Mọi thành phần khác vẫn phải qua novelty check so với các tập trước (`core/02_workflow.md`).
3. G3 vẫn trình 2–3 hướng, nhưng các hướng chỉ khác nhau ở phần variable.
4. Teaser tập sau (`codex/02_narrative.md` → Series teaser) chỉ dùng khi `next` đã chốt.
5. Signature không mượn của kênh khác (`core/08_reference-study.md`).
6. Sau mỗi tập: `showrunner` cập nhật bảng Episodes và bài học; signature chỉ đổi khi `user` duyệt.
