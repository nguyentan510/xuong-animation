# 03 · Information

**Purpose.** Đảm bảo mọi điều phim khẳng định là đúng, có nguồn, đủ ngữ cảnh. Đây là lớp người xem dựa vào để tin cả phim.

## Questions
- Câu nào là khẳng định sự thật? Nguồn của nó là gì, và nguồn có đáng tin cho lĩnh vực này không?
- Số liệu có mốc thời gian, đơn vị, phạm vi (ở đâu, cho ai) không?
- Điều nào chưa chắc chắn cần gắn ⚠ để người đặt hàng quyết?
- Hình minh hoạ có vô tình khẳng định điều sai không (tỉ lệ cột, màu, thứ tự)?

## Levers
- Mức chi tiết: con số chính xác hay khoảng, hay so sánh định tính.
- Cách hiện nguồn: trong lời, trên màn hình, hay chỉ trong `beat-sheet.md`.
- Đơn giản hoá: làm tròn, ẩn dụ, so sánh với thứ quen thuộc, miễn là không làm sai bản chất.

## Signals
- Tốt: mọi số liệu trong lời và trên màn hình truy được về `[N…]` trong beat sheet; hình tỉ lệ đúng với số.
- Thất bại: con số không có nguồn; biểu đồ phóng đại khác biệt; ví dụ minh hoạ bị hiểu như sự thật.

## Anti-patterns
- Bịa số, thành phần, trích dẫn, thông số cho "đủ đầy".
- Nêu thương hiệu, nhà cung cấp, giá khi brief không cho phép.
- Lời khuyên vượt quá phạm vi (y khoa, đầu tư, pháp lý) mà không có cảnh báo phù hợp. Xem domain pack.

## Interplay
Ràng buộc Typography (số trên màn hình), Space (tỉ lệ hình), Narrative (không dựng điểm lật trên thông tin chưa chắc).

## Examples
- **Ẩm thực:** tỉ lệ chất béo của một nguyên liệu phải lấy từ tiêu chuẩn hoặc nhãn sản phẩm, ghi nguồn; không suy từ trí nhớ.
- **Tài chính cá nhân:** lãi suất và mức lạm phát luôn kèm thời điểm và nguồn chính thức; ví dụ tính toán ghi rõ là giả định.
- **Sức khoẻ:** triệu chứng và ngưỡng cần đi khám lấy từ hướng dẫn của cơ quan y tế; phim không thay lời khuyên của bác sĩ.

## Patterns

| Pattern | Làm gì cho người xem | Hợp khi | Không hợp khi |
| --- | --- | --- | --- |
| Source line (dòng nguồn trên màn hình) | Một dòng chữ nhỏ ở góc, đổi theo đoạn ("Nguồn: <báo>, <ngày>"). Người xem tin hơn mà không bị cắt mạch | Phim có số liệu, sự kiện, trích dẫn | Đoạn chỉ cảm xúc, không có dữ kiện; dòng nguồn không được che chủ thể |
| Real anchor (ảnh thật làm điểm neo) | Ảnh thật (khung kiểu polaroid, có chú thích) chen vào hoạt hình, cho biết "cái này có thật, ở đây" | Đề tài có địa điểm, vật thể, sự kiện thật | Không có ảnh rõ giấy phép; ảnh làm lộ người, thương hiệu, nhà cung cấp |
| Concrete number beats (nhịp số cụ thể) | Mỗi đoạn một con số đắt (21 km, 2,5 cm) làm điểm nhớ | Có số liệu có nguồn và dễ hình dung | Số ước lượng, số không nguồn, quá nhiều số liền nhau |

Nguồn hiện trên màn hình ghi vào `shots.json` → `sources` (chuỗi ngắn). Ảnh thật ghi vào `assets.json` với `license` và `credit`.

## In the toolkit
`src/kit/anchors.tsx`: `SourceLine`, `PhotoCard`. Nguồn `[N…]` và ⚠ trong beat sheet; trường `sources`, `flags` trong `shots.json`; QA đối chiếu ở `core/agents/07_qa.md`.
