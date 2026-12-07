# 05 · Light

**Purpose.** Tạo hình khối cho vật, dẫn mắt tới điều quan trọng, và đặt tâm trạng, thời điểm cho cảnh.

## Questions
- Nguồn sáng chính (key light) trong thế giới này là gì, ở đâu? Có lý do tồn tại trong cảnh không (cửa sổ, đèn, màn hình, mặt trời)?
- Mắt người xem cần rơi vào đâu? Ánh sáng có đang làm điều đó không?
- Tâm trạng của shot là gì, và màu, độ tương phản ánh sáng có khớp không?
- Bóng đổ của mọi vật có cùng hướng không?

## Levers
- Hướng, độ cứng/mềm, màu (ấm/lạnh) của key light.
- Fill (độ tối của vùng bóng), rim (viền sáng tách vật khỏi nền).
- Tương phản tổng thể; vùng sáng nhất nằm ở đâu.
- Bóng: bóng đổ, bóng tiếp xúc (contact shadow), ambient occlusion.
- Grade màu toàn phim; vignette.
- Ánh sáng có thể là chính nội dung (bật đèn = hiểu ra; tối dần = rủi ro).

## Signals
- Tốt: vật có khối 3 tông (sáng, tối, bóng), đứng vững trên mặt phẳng; điểm sáng nhất trùng điểm cần nhìn.
- Thất bại: ánh sáng phẳng khiến vật như dán; bóng hai hướng; mọi thứ sáng như nhau nên không biết nhìn đâu.

## Anti-patterns
- Dùng một thiết lập ánh sáng mẫu cho mọi phim.
- Hiệu ứng sáng chói không có nguồn.
- Grade quá mạnh làm sai màu thật của vật (đặc biệt thực phẩm, da người).

## Interplay
Phụ thuộc Space (vị trí nguồn sáng); quyết định Surface (chất liệu chỉ hiện khi có ánh sáng); Atmosphere làm tia sáng thấy được.

## Examples
- **Ẩm thực:** nắng sáng xiên qua cửa sổ bếp, ấm, làm lộ vân bề mặt của bột và độ bóng của bơ.
- **Tài chính cá nhân:** cảnh nợ chồng chất dùng ánh sáng lạnh, tương phản cao; khi có kế hoạch, một vùng sáng ấm lan ra từ bàn làm việc.
- **Sức khoẻ:** phòng khám dùng ánh sáng mềm, đều, trung tính để tạo cảm giác tin cậy, không gây lo âu.

## Patterns

| Pattern | Làm gì cho người xem | Hợp khi | Không hợp khi |
| --- | --- | --- | --- |
| Light as emotional marker (ánh sáng đánh dấu đổi cảm xúc) | Đổi thời điểm hoặc nguồn sáng (ngày → đêm, đèn pin trong tối) khi câu chuyện đổi trạng thái | Phim có bước ngoặt rõ (sự cố, giải pháp, thành công) | Đổi sáng liên tục không theo nhịp kể, làm rối |
| Matched light 2D–3D (ánh sáng khớp giữa nền SVG và vật 3D) | Vật 3D đứng trong cùng một thế giới với nền: key light 3D đặt đúng hướng mặt trời/đèn vẽ trong nền, màu lấy từ `LightSetup` của cảnh | Mọi shot dùng Hero prop 3D (`06_surface.md`); nắng ngược làm thuỷ tinh, chất lỏng sáng viền rất hợp | Nền không có nguồn sáng rõ: chọn nguồn trước rồi mới dựng 3D |

## In the toolkit
`src/stage/lighting.tsx`: kiểu `LightSetup` (agent tự tạo), `KeyGlow`, `LightRays`, `Grade`, `FilmGrain`; `EXAMPLE_LIGHTS` chỉ là ví dụ. `ContactShadow` trong `materials.tsx`. 3D: `StudioEnv` (phản chiếu), `directionalLight` theo `LightSetup.key`, viền `GlassShell.rimColor` lấy màu key.
