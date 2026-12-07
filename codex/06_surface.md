# 06 · Surface

**Purpose.** Cho người xem biết vật làm bằng gì, nặng nhẹ, nóng lạnh, thật hay giả, qua chất liệu bề mặt.

## Questions
- Chất liệu của vật có quan trọng với ý đang nói không (ví dụ khác biệt giữa hai thứ nằm ở kết cấu)?
- Người xem cần "cảm" được bề mặt (mịn, thô, bóng, xốp) hay chỉ cần nhận ra vật?
- Mức chi tiết bao nhiêu thì vẫn hợp phong cách tổng thể?

## Levers
- Màu nền và biến thiên màu; độ bóng (highlight); kết cấu (noise, vân, sợi); độ trong suốt, khúc xạ.
- Mức hiện thực: phẳng cách điệu, 2.5D có texture, hay 3D vật lý.
- Thay đổi chất liệu theo thời gian (chảy, khô, gỉ, nứt) như một phần câu chuyện.

## Signals
- Tốt: nhìn khung tĩnh vẫn đoán được chất liệu; chất liệu thống nhất phong cách giữa các vật.
- Thất bại: mảng màu phẳng lớn không có thông tin; mọi vật cùng một kiểu bóng nhựa.

## Anti-patterns
- Texture nặng ở mọi nơi làm rối và che chữ.
- Chất liệu sai sự thật (ví dụ món ăn bóng như nhựa, kim loại phẳng như giấy).

## Interplay
Cần Light để hiện ra; ảnh hưởng Atmosphere (hơi nước trên bề mặt nóng); Information (kết cấu có thể chính là bằng chứng).

## Examples
- **Ẩm thực:** hai khối nguyên liệu cùng màu nhưng một khối mịn bóng, một khối hơi xốp; chất liệu chính là điểm khác.
- **Tài chính cá nhân:** đồng xu cũ mờ xỉn cạnh đồng xu mới bóng, gợi giá trị bị bào mòn theo thời gian.
- **Công nghệ:** con chip với lớp kim loại phản chiếu và mạch in nổi, để vật vô hình có cảm giác chạm được.

## Patterns

| Pattern | Làm gì cho người xem | Hợp khi | Không hợp khi |
| --- | --- | --- | --- |
| Hero prop 3D on baked SVG (vật anh hùng 3D trên nền SVG bake) | Vật chính có thuỷ tinh, chất lỏng, kim loại, đá, giọt đọng thật; nền vẫn là thế giới minh hoạ của phim | Shot cận vật mà intent nằm ở chất liệu (trong suốt, tan, khuấy, phản chiếu) hoặc camera xoay quanh vật; vật lặp lại nhiều shot hoặc nhiều tập | Bối cảnh rộng, sơ đồ, chữ, nhân vật 2D; vật hữu cơ phức tạp (người, cây, nhà); vật 3D "thật" lệch hẳn phong cách minh hoạ mà không có DOF che |
| Reference-traced SVG (SVG vẽ theo ảnh tham chiếu) | Hình hữu cơ (nhà, cây, đồ vật) có tỉ lệ và chi tiết đúng hơn vẽ từ lời mô tả, vẫn là SVG nhiều lớp | Bối cảnh cần "đủ đầy" và nhận ra được; vật thật cần đúng hình dáng | Chi tiết mịn kiểu ảnh chụp: số path tăng rất nhanh, nên giản lược hoặc bake |

Khi dùng Hero prop 3D: một vật một shot là đủ, ánh sáng khớp nguồn sáng trong nền SVG (`05_light.md`), phía trên vẫn phủ lớp grade, hạt phim SVG để vật và nền cùng một look.

## In the toolkit
`src/stage/materials.tsx` (`MaterialDefs`: gỗ, gốm, cà phê, kính, đồng, len, gạch, nhiễu bề mặt). Thêm chất liệu mới theo quy ước `mat-<tên>`. 3D: `src/stage3d` (`GlassShell`, `LayeredLiquid`, `IceCubes`, `Condensation`, `StudioEnv`), ví dụ Studio → Dev → ExampleHero3D. Thuỷ tinh lồng thuỷ tinh: three.js không hiện vật `transmission` bên trong vật `transmission` khác, nên `GlassShell` mặc định là thân trong mờ + viền Fresnel.
