# 04 · Space

**Purpose.** Tổ chức khung hình thành một không gian có chiều sâu và thứ bậc, để mắt người xem rơi đúng chỗ, đúng lúc, và để chủ thể có một thế giới thuộc về.

## Questions
- Chủ thể là gì, và mắt cần thấy nó trong bao lâu?
- Chủ thể đang ở đâu? Bối cảnh nào giúp người xem hiểu nó được dùng thế nào, bởi ai, lúc nào?
- Cần bao nhiêu chiều sâu: một mặt phẳng sạch (sơ đồ) hay nhiều lớp (thế giới thật)?
- Hậu cảnh kể thêm điều gì, hay chỉ làm rối?
- Tiền cảnh có giúp cảm giác "đang nhìn qua" không, hay che chủ thể?

## Levers
- Mặt phẳng độ sâu: backdrop (xa), background, midground, subject, foreground (sát ống kính). Đặt tên khác nếu hợp hơn.
- Parallax: lớp xa dịch chậm, lớp gần dịch nhanh khi máy quay di chuyển.
- Depth of field: lớp lệch mặt nét mờ dần, kéo mắt về chủ thể.
- Bố cục: đối xứng, một phần ba, khoảng trống cho chữ, đường dẫn mắt.
- Tỉ lệ: cận, trung, toàn; góc máy ngang, từ trên, từ dưới.
- Mức trừu tượng: bối cảnh thật, bối cảnh cách điệu, hay không gian ẩn dụ.

## Signals
- Tốt: dừng ở bất kỳ khung nào, người xem vẫn biết nhìn vào đâu và chủ thể đang ở đâu.
- Thất bại: vật trôi trên nền trống không có lý do; hậu cảnh tranh sự chú ý; chữ đè lên chủ thể.

## Anti-patterns
- Đếm cho đủ số lớp thay vì hỏi mỗi lớp kể điều gì.
- Bối cảnh trang trí không liên quan tới nội dung.
- Mọi phim dùng cùng một kiểu bối cảnh.

## Patterns

| Pattern | Làm gì cho người xem | Hợp khi | Không hợp khi |
| --- | --- | --- | --- |
| Baked cards in 3D (lớp SVG bake đặt trong không gian 3D) | Các lớp hậu, trung, tiền cảnh SVG đặt ở độ sâu thật: camera xoay nhẹ vẫn có parallax đúng, vật thuỷ tinh khúc xạ được nền | Shot có vật 3D (`06_surface.md`) hoặc camera cần xoay/đẩy quanh chủ thể | Chỉ trượt/zoom phẳng: `Stage` + `Layer` rẻ và nhanh hơn; xoay quá ±10° sẽ lộ tấm phẳng |

## Interplay
Light tạo khối trong không gian này; Atmosphere nằm giữa các lớp; Motion & camera làm lộ chiều sâu; Typography cần vùng trống.

## Examples
- **Ẩm thực:** nguyên liệu đặt trên bàn bếp, có tay người đang dùng và dụng cụ phía sau, thay vì chỉ một khối trên nền giấy.
- **Tài chính cá nhân:** khái niệm trừu tượng (quỹ dự phòng) thành không gian ẩn dụ: một căn phòng có chiếc ô treo cạnh cửa, phía ngoài cửa sổ trời sắp mưa.
- **Công nghệ:** dữ liệu đi qua mạng được dựng như một thành phố nhìn từ trên cao, các tầng mạng là các lớp độ sâu.

## In the toolkit
`src/stage`: `Stage`, `Layer` (depth, parallax, DOF tự động); `src/library`: `Camera2D`, `Parallax`; 3D: `src/stage3d` `BakedCard` + `tools/bake_backdrop.py` (mờ theo độ sâu thay DOF), `OrbitRig`. Ví dụ: `examples/cafe-scene/`.
