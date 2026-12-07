# 11 · Rhythm

**Purpose.** Cho mỗi ý đủ thời gian để vào đầu người xem, và giữ nhịp để họ không rời đi.

## Questions
- Sau ý này người xem cần bao lâu để hiểu trước khi sang ý tiếp?
- Chỗ nào cần nhanh để giữ năng lượng, chỗ nào cần chậm để thấm?
- Độ dài tổng có hợp lượng ý không?

## Levers
- Khoảng nghỉ sau câu (gap), độ dài giữ cuối cảnh (tail).
- Mật độ cắt; độ dài shot; chuyển cảnh nhanh hay chậm.
- Lặp lại có chủ đích một hình hoặc một câu để nhấn.

## Signals
- Tốt: người xem không phải tua lại để hiểu; không có đoạn ì.
- Thất bại: nối câu liền không nghỉ; chuyển cảnh cắt mất cuối lời.

## Anti-patterns
- Rút ngắn tối đa vì nghĩ ngắn luôn tốt hơn (bài học phim bơ: bản 99 giây có nghỉ được điểm cao hơn bản 43 giây).
- Nhịp đều tuyệt đối từ đầu tới cuối.

## Interplay
Điều phối Narrative, Sound, Motion; Typography cần đủ thời gian đọc.

## Examples
- **Ẩm thực:** nghỉ nửa giây sau khi lộ khác biệt chính, để người xem nhìn kỹ hai vật.
- **Tài chính cá nhân:** đoạn cộng dồn chạy nhanh dần, rồi dừng hẳn một nhịp trên con số cuối.
- **Giáo dục:** sau câu hỏi đố, giữ im lặng đủ để người xem tự nghĩ.

## Patterns

| Pattern | Làm gì cho người xem | Hợp khi | Không hợp khi |
| --- | --- | --- | --- |
| Fast pace (nhịp đọc nhanh) | Khoảng 3,5 âm tiết/giây, câu ngắn, liệt kê dồn dập. Giữ người xem lướt | Mỗi câu gắn một hình cụ thể, có phụ đề, hook mạnh | Người xem mới với chủ đề; nhiều số liệu cần ngẫm |
| Measured pace (nhịp vừa có nghỉ) | Khoảng 2,5–3 âm tiết/giây, có khoảng nghỉ sau ý quan trọng | Giải thích khái niệm, người xem cần hiểu để làm theo | Nội dung nhẹ, giải trí |

Tốc độ đích ghi vào `brief.pace` (âm tiết/giây); `validate.py` báo tốc độ thực tế từ `vo.json`. Nhanh không tự động tốt hơn: bài học phim bơ cho thấy bản có nghỉ được điểm cao hơn. Chọn theo người xem và intent.

## In the toolkit
`scenes.json` (`gaps`, `tail`, `transition`), `src/kit/timing.ts`, `tools/timeline.py`.
