# 08 · Motion & camera

**Purpose.** Cho vật chuyển động đúng như ngoài đời để người xem tin, và dùng máy quay để kể: dẫn mắt, nhấn mạnh, chuyển ý.

## Questions
- Vật này ngoài đời chuyển động thế nào khi được dùng? Chuyển động có thể hiện đúng chức năng không?
- Máy quay đang làm gì cho intent: đẩy vào để nhấn, lùi ra để thấy toàn cảnh, lia để nối hai vật?
- Chuyển động có xảy ra đúng lúc lời nhắc tới không?

## Levers
- Loại chuyển động vật: trượt, rơi, biến hình, tan chảy, lắp ghép; easing và spring.
- Máy quay: push, pull, pan, tilt, rung nhẹ, đứng yên.
- Mốc thời gian: bám `p.at[lineId]` của câu lời.
- Chuyển cảnh: cắt, trượt, xoá, đi xuyên qua vật.

## Signals
- Tốt: chuyển động giải thích được điều đang nói; máy quay chuyển động làm lộ chiều sâu của Space.
- Thất bại: vật xoay vô cớ; mọi thứ cùng bay vào một kiểu; máy quay rung liên tục gây mệt.

## Anti-patterns
- Chuyển động sai thực tế (bài học phim bơ: cây cán bột xoay tròn làm người xem nghi cả nội dung).
- Chuyển động không theo frame (CSS animation, `Math.random`), render lại ra khác.

## Interplay
Làm lộ Space (parallax); phối hợp Rhythm và Sound (SFX trùng chuyển động); Character dùng pose key.

## Examples
- **Ẩm thực:** bơ được phết ra theo đường dao, mép tan dần khi gặp bánh nóng, máy quay đẩy nhẹ vào bề mặt.
- **Tài chính cá nhân:** đồng xu rơi vào hũ từng đồng đúng nhịp đếm của lời; máy quay lùi ra để thấy hũ đã đầy một nửa.
- **Giáo dục:** các mảnh ghép tự lắp thành hình hoàn chỉnh theo từng bước giải thích.

## Patterns

| Pattern | Làm gì cho người xem | Hợp khi | Không hợp khi |
| --- | --- | --- | --- |
| Continuous camera (một cú máy liền mạch) | Nối các ý bằng chuyển động máy: từ toàn cảnh zoom vào chi tiết, đi xuyên qua vật, chui vào mặt cắt. Người xem luôn biết mình đang ở đâu trong hệ thống | Đề tài có không gian liên tục (công trình, cơ thể, bản đồ, quy trình) | Các ý không liên quan về không gian; cú máy dài làm chậm nhịp |
| High visual change density (đổi hình dày) | Mỗi cụm lời có một thay đổi hình (vật mới, tư thế mới, máy dịch). Mắt luôn có việc | Nhịp đọc nhanh, người xem lướt | Cần thời gian đọc số liệu hoặc ngẫm; đổi hình không mang nghĩa |
| Flash insert (chèn nhanh) | Thay đồ hoạ nhanh trong một cụm ngắn để nhấn liệt kê ("khoan, nổ, dọn, khoan") | Câu liệt kê dồn dập | Dùng liên tục; có người xem nhạy cảm ánh sáng nhấp nháy |

## In the toolkit
`src/stage/Stage.tsx` (camera keyframe), `src/library`: `Camera2D`, `DrawPath`, `MorphShape`, `SceneTransition`; `@remotion/transitions`; `src/kit/timing.ts` (`scenePlan`).
