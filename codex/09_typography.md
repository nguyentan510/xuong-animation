# 09 · Typography

**Purpose.** Đưa chữ lên màn hình để neo ý chính, con số, thuật ngữ, cho người xem không bật tiếng hoặc cần nhìn lại.

## Questions
- Chữ này thêm gì mà lời và hình chưa có? Nếu không thêm gì, có cần không?
- Người xem có đọc kịp và đọc được trên điện thoại không?
- Chữ có nằm trong vùng an toàn của nền tảng và không đè chủ thể không?

## Levers
- Loại chữ: chữ khoá, con số, nhãn, phụ đề.
- Kích thước, độ đậm, màu, nền chữ (plate) để đọc được trên hình phức tạp.
- Thời gian đứng; cách vào/ra; nhấn màu cho từ quan trọng.
- Font: một họ font đủ dấu tiếng Việt, chọn theo bản sắc phim.

## Signals
- Tốt: tắt tiếng vẫn nắm được ý chính; chữ không bị blur, không bị grade làm mất tương phản.
- Thất bại: chữ quá nhiều, quá nhỏ, đứng quá ngắn; hai khối chữ chồng nhau.

## Anti-patterns
- Phụ đề nguyên văn dày đặc, cỡ lớn, đứng yên, không có chủ đích (khác với karaoke captions có nhịp và từ khoá, xem Patterns).
- Mỗi cảnh một font, một kiểu.

## Interplay
Cần Space (vùng trống); Information (số đúng nguồn); Rhythm (đủ thời gian đọc).

## Examples
- **Ẩm thực:** chữ khoá ngắn "Giống mà khác?" đặt trên nền giấy, đứng đủ lâu để đọc.
- **Tài chính cá nhân:** con số lớn đếm lên khi cộng dồn, có đơn vị và mốc thời gian nhỏ bên dưới.
- **Sức khoẻ:** nhãn ngắn chỉ vào vùng cơ thể, màu trung tính, tránh màu đỏ gây hoảng.

## Patterns

| Pattern | Làm gì cho người xem | Hợp khi | Không hợp khi |
| --- | --- | --- | --- |
| Karaoke captions (phụ đề từng từ) | Mỗi lần hiện một cụm ngắn (khoảng 3–5 từ); từ chưa đọc mờ, từ đang đọc sáng, từ khoá tô màu nhấn. Người xem tắt tiếng vẫn theo kịp; nhịp nhanh vẫn hiểu | Nhịp đọc nhanh, người xem hay tắt tiếng, phụ đề là một phần bản sắc (`brief.subtitles = true`) | Phim chậm, nhiều số liệu cần chữ khoá lớn; cụm phụ đề đè chủ thể |
| Caption follows layout (phụ đề theo bố cục) | Vị trí phụ đề đổi theo cảnh (giữa hoặc dưới) để không đè chủ thể | Bố cục mỗi cảnh khác nhau | Vị trí nhảy liên tục trong cùng một cảnh |
| Hook title (tiêu đề câu hỏi) | Câu hỏi lớn ở giây đầu, phần gây tò mò tô màu riêng | Phim mở bằng câu hỏi | Tiêu đề dài, đọc không kịp trong 2 giây |

Phụ đề karaoke và chữ khoá có thể cùng tồn tại nếu không chồng nhau. Từ khoá cần tô màu ghi trong `shots.json` → `layers.typography.content`.

## In the toolkit
`src/kit/ui.tsx` (`Chip`, `ChapterBadge`, `FactCard`, `Bar`), `src/library`: `KineticText`, `Subtitle`; `src/kit/captions.tsx`: `KaraokeCaptions` (cần `words.json` từ `tools/word_timings.py`), `HookTitle`; font trong `src/fonts.ts`.
