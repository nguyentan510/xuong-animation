# 12 · Character (tuỳ chọn)

**Purpose.** Khi brief yêu cầu, dùng người hoặc linh vật để mang cảm xúc, làm mẫu hành vi, hoặc dẫn chuyện. Chỉ dùng khi `brief.characters = true`.

## Questions
- Nhân vật giúp intent thế nào mà đồ vật hay sơ đồ không làm được?
- Nhân vật là ai với người xem: chính họ, người họ muốn trở thành, chuyên gia, hay người dẫn chuyện?
- Nhân vật xuất hiện cả phim hay chỉ ở vài shot?
- Ngoại hình, trang phục có phù hợp người xem và không định kiến không?

## Levers
- Mức chi tiết: bóng dáng, bàn tay, bán thân, toàn thân; cách điệu hay gần thật.
- Biểu cảm, ánh mắt, tư thế, cử chỉ; hành động với vật.
- Bảng màu và hình khối nhận diện; thống nhất qua mọi shot (character sheet).
- Nói hay không nói (lip-sync là nhánh tuỳ chọn).

## Signals
- Tốt: nhân vật làm hành động cụ thể khớp câu lời; người xem đồng cảm hoặc bắt chước được hành vi.
- Thất bại: nhân vật đứng làm cảnh; biểu cảm không khớp nội dung; tay cầm vật sai cách.

## Anti-patterns
- Thêm nhân vật vào mọi phim theo thói quen.
- Nhân vật giống người thật hoặc nhân vật có bản quyền.
- Định kiến về giới, tuổi, vùng miền, nghề nghiệp.

## Interplay
Space (nhân vật thuộc bối cảnh nào); Light (cel shading cùng hướng key); Motion (pose key bám lời); Narrative (vai trong câu chuyện).

## Examples
- **Ẩm thực:** người thợ làm bánh nhìn hai mẻ bánh khác nhau, nhíu mày rồi hiểu ra.
- **Tài chính cá nhân:** một người trẻ mở ví cuối tháng, ngạc nhiên rồi bắt đầu ghi chép.
- **Sức khoẻ:** bác sĩ chỉ minh hoạ trên mô hình, biểu cảm bình tĩnh để người xem yên tâm.

## Patterns

| Pattern | Làm gì cho người xem | Hợp khi | Không hợp khi |
| --- | --- | --- | --- |
| Prop-swap mascot (linh vật đổi vai bằng phụ kiện) | Một hình khối đơn giản có chân, đổi mũ hoặc vật cầm để thành người dân, công nhân, chuyên gia. Người xem nhận vai ngay, không cần mặt chi tiết | Phim cần nhiều vai ngắn; muốn nhẹ nhàng, rẻ để làm bằng code | Cần biểu cảm tinh tế hoặc làm mẫu thao tác tay |
| Clone for collective (nhân bản thể hiện tập thể) | Nhân bản linh vật thành đám đông, đội, hai phe | Nói về nhóm, đội, quy mô | Cần phân biệt từng cá nhân |
| Viewer avatar (linh vật là người xem) | Linh vật đại diện "bạn" khi phim dùng viewer as protagonist | Kết hợp pattern nhập vai ở `02_narrative.md` | Người xem khó đồng nhất với hình dạng linh vật |

## In the toolkit
`src/character/Mascot.tsx`: linh vật khối đổi phụ kiện (`prop`), nhân bản bằng nhiều instance. `src/character`: `Character` (rig SVG, `part="body" | "arms"`), `rig.ts` (IK 2 khớp, `poseAt`, `blinkOpen`), `palette.ts`. Nhân vật mẫu trong `examples/` chỉ minh hoạ kỹ thuật.
