# 07 · Atmosphere

**Purpose.** Làm cho không gian có không khí: nhiệt độ, độ ẩm, thời tiết, bụi, hơi, để cảnh có cảm giác đang sống.

## Questions
- Trong thế giới thật của cảnh này, không khí có gì (hơi nóng, sương, bụi trong nắng, mưa)?
- Hiệu ứng này có lý do vật lý hoặc lý do kể chuyện không?
- Nó có che chủ thể hoặc chữ không?

## Levers
- Hạt: bụi, mưa, tuyết, tia lửa, bong bóng.
- Khói, hơi nước, sương, gợn nhiệt.
- Tia sáng (god rays), bokeh từ đèn hậu cảnh.
- Mật độ, tốc độ, hướng di chuyển; xuất hiện theo nhịp lời.

## Signals
- Tốt: người xem cảm được nhiệt độ hay thời tiết mà không cần lời nói.
- Thất bại: hiệu ứng trang trí lấp lánh không có nguồn; quá dày làm mờ thông tin.

## Anti-patterns
- Dùng cùng một bộ hiệu ứng cho mọi cảnh.
- Hiệu ứng lặp nhấp nháy không xác định (render lại ra khác).

## Interplay
Làm Light thấy được (tia sáng qua bụi); hỗ trợ Surface (hơi trên đồ nóng); Sound nên khớp (mưa có tiếng mưa).

## Examples
- **Ẩm thực:** hơi nước bốc lên từ món vừa nấu báo hiệu nhiệt độ, tắt dần khi món nguội.
- **Tài chính cá nhân:** những chiếc lá rơi chậm quanh chiếc ví mở để gợi tiền "rơi rụng" từ từ, dừng lại khi có kế hoạch tiết kiệm.
- **Sức khoẻ:** không khí phòng ngủ có ánh sáng xanh của màn hình và hạt bụi lơ lửng, gợi giấc ngủ kém chất lượng.

## Patterns

| Pattern | Làm gì cho người xem | Hợp khi | Không hợp khi |
| --- | --- | --- | --- |
| Weather as emotional marker (thời tiết đánh dấu cảm xúc) | Mưa, sương, khói xuất hiện đúng đoạn khó khăn rồi tan khi có lời giải | Có đoạn xung đột trong câu chuyện | Thời tiết sai sự thật của sự kiện có nguồn |

## In the toolkit
`src/stage/effects.tsx`: `Steam`, `DustMotes`, `Bokeh`; `lighting.tsx`: `LightRays`, `FilmGrain`. Mọi hiệu ứng là hàm của frame.
