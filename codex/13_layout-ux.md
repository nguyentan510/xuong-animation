# 13 · Layout & UX (quy chuẩn bố cục khung hình)

**Purpose.** Giữ cho mọi khung hình đọc được, không vỡ, không bị nền tảng che, trên màn hình điện thoại nhỏ. Đây là lớp **xuyên suốt** (không thuộc một shot): nó là hàng rào kỹ thuật cho Space (04) và Typography (09). Không dùng để chọn phong cách; phong cách do brief và Art Director quyết.

Mọi con số ở đây là **mặc định** (đổi được bằng `style-guide.md`, kèm lý do). Quy tắc ghi theo hai đơn vị: px ở khung HD (cạnh ngắn = 1080) và % cạnh ngắn `S`, để đổi tỉ lệ khung không phải đoán lại. Công cụ kiểm: `tools/check_layout.py` (xem cuối trang).

## Questions
- Ở khung nào nhìn kỹ nhất (dừng hình), có chữ, thẻ, hay chủ thể nằm sát mép, bị cắt, hoặc đè nhau không?
- Nền tảng đích che vùng nào (tên kênh, nút, thanh tiến trình, phụ đề hệ thống)?
- Người xem đọc trên điện thoại cách mắt 30 cm có đọc hết chữ trong thời gian nó hiện không?
- Khi đổi 9:16 sang 16:9 (hoặc ngược lại), bố cục được dựng lại hay chỉ bị kéo giãn?

## 1. Hồ sơ khung (profile)

| Khung | Kích thước | Safe area (chữ, số, thẻ chứa chữ) | Lề thẻ tối thiểu tới mép | Chừa cho nền tảng |
| --- | --- | --- | --- | --- |
| 9:16 (Reels, TikTok, Shorts) | 1080×1920 | trên 250, dưới 400, hai bên 80 | 48 | tên kênh, mô tả, nút ở dưới và bên phải |
| 16:9 (YouTube, web) | 1920×1080 | trên 72, dưới 120, hai bên 96 | 48 | thanh tiến trình và phụ đề hệ thống ở dưới |
| 1:1 (feed) | 1080×1080 | trên 72, dưới 100, hai bên 72 | 40 | nhãn đầu bài ở dưới |
| 4:5 (feed) | 1080×1350 | trên 110, dưới 200, hai bên 64 | 40 | nhãn đầu bài, nút ở dưới |

`brief.aspect` chọn hồ sơ; `style-guide.md` có thể ghi hồ sơ riêng. Công cụ đọc cùng bảng này (`PROFILES` trong `tools/check_layout.py`); sửa một nơi thì sửa cả hai.

## 2. Quy tắc

Mỗi quy tắc có mã để QA ghi vào issue (`category: "layout"`, kèm mã).

### Lề, viền, tràn viền
- **L1 Chữ nằm trọn trong safe area**, kể cả sau xoay (dùng bbox đã xoay) và ở đỉnh chuyển động (spring vọt quá đích). Ngoại lệ: chữ cố ý trượt ra khỏi khung khi thoát, và không còn đọc được từ lúc nó chạm mép.
- **L2 Thẻ, bảng, nhãn: hoặc cách mép đủ xa, hoặc tràn hẳn.** Khoảng cách tới mép khung `d`: `d ≥ lề tối thiểu` (bảng 1) là đạt; `d < 0` (tràn hẳn, nội dung của thẻ vẫn nằm trong safe area) chỉ khi cố ý và ghi `bleed` trong `why`. **Vùng cấm là 0 ≤ d < lề tối thiểu** (sát viền): trông như lỗi căn lề, và trên điện thoại bị bo góc màn hình hoặc viền nền tảng ăn mất.
- **L3 Thẻ này với thẻ kia**: cách nhau `≥ 24 px` (≈ 2,2% S) hoặc chồng nhau rõ ràng có thứ tự lớp (chồng ít nhất 1/3 bề rộng thẻ nhỏ hơn, có bóng). Khe hở 1–23 px là vùng cấm (nhìn như dính nhau).
- **L4 Đệm trong thẻ** (từ chữ tới mép thẻ): ngang `≥ 0,4 × cỡ chữ` và `≥ 24`, dọc `≥ 0,25 × cỡ chữ` và `≥ 20`. Chữ chạm hoặc tràn mép thẻ là lỗi.
- **L5 Chủ thể quan trọng không bị cắt mép** trừ khi cắt có chủ đích (cận cảnh) và phần còn lại đủ nhận ra. Nền và bản đồ không được lộ mép khi camera dịch.
- **L6 Căn hàng**: các thẻ cùng cột dùng chung mép trái và bề rộng (lệch ≤ 4 px); không quá 3 trục căn trong một khung.

### Chữ đè nhau và đè hình
- **T1 Hai khối chữ không chồng bbox** ở bất kỳ khung nào hiện quá 3 frame, kể cả lúc vào/ra. Chữ vào khi chữ cũ chưa thoát: chờ hoặc dời vị trí.
- **T2 Chữ không đè lên chủ thể** (vật, mặt, số liệu chính của hình). Đè lên nền phức tạp (bản đồ, ảnh) thì phải có tấm đệm (plate) đục `≥ 0,75` hoặc nền tối mờ.
- **T3 Chữ chính không đè lên thẻ khác**: thẻ phụ phía sau thẻ chữ thì phải mờ đi hoặc lệch khỏi dòng chữ.
- **T4 Tối đa 3 khối chữ cùng lúc** trên khung 9:16 (4 trên 16:9); tối đa 3 cỡ chữ khác nhau trong một khung, mỗi bậc hơn bậc dưới `≥ 1,4 lần`.

### Cỡ chữ và đọc được
| Vai | Tối thiểu (S = 1080) | % S | Ghi chú |
| --- | --- | --- | --- |
| Chữ khoá, con số lớn | 84 | 7,8% | `≤ 4 từ`, đứng `≥ 2,5 s` |
| Tiêu đề thẻ | 48 | 4,4% | |
| Chữ thân, chú thích đọc để hiểu | 36 | 3,3% | |
| Nhãn phụ, credit, nguồn (không bắt buộc đọc) | 30 | 2,8% | không bao giờ dưới 28 |

- **T5** Chữ dưới ngưỡng của vai nó là lỗi. Với khung khác 1080, nhân theo `S / 1080`.
- **T6 Độ dài dòng**: tối đa 28 ký tự mỗi dòng chữ khoá, 34 ký tự dòng thân trên 9:16; tối đa 42 trên 16:9. Mỗi khối tối đa 3 dòng. Ngắt dòng theo ý, không để một chữ lẻ ở dòng cuối.
- **T7 Thời gian đứng**: `giây ≥ 1,0 + 0,3 × số từ` (chữ khoá 2,5 s). Số liệu cần so sánh thêm 1 s.

### Font và dấu tiếng Việt
- **F1 Một họ font** cho toàn phim (thêm tối đa một họ cho số hoặc mono nếu có lý do). Họ font phải đủ bộ ký tự Latin mở rộng và Việt: `U+0102–0103, 0110–0111, 0128–0129, 0168–0169, 01A0–01A1, 01AF–01B0, 1EA0–1EF9`. Thiếu glyph thì trình duyệt tự đổi sang font khác giữa chừng (nhìn như "lỗi font").
- **F2 Chuẩn hoá NFC** mọi chuỗi hiện trên màn hình (`script.json`, `shots.json`, literal trong TSX). Dấu tổ hợp rời (`a` + `U+0301`) hiển thị lệch dấu ở nhiều font.
- **F3 Chiều cao dòng đủ chỗ cho dấu**: dòng thân `line-height ≥ 1,3`; chữ khoá một dòng `≥ 1,15`; chữ khoá nhiều dòng và **chữ HOA có dấu** `≥ 1,2`. Dưới ngưỡng thì dấu mũ của dòng dưới chạm hoặc bị cắt bởi hộp của dòng trên (đặc biệt `Ệ Ầ Ẫ Ữ`). Với tiêu đề xếp dòng dày, mở rộng `padding` của hộp chứa, không để `overflow: hidden` ăn dấu.
- **F4 Chữ tắt font**: không dùng font ngoài họ đã nạp; đợi font nạp xong trước khi render (`delayRender`/`fontsReady`); không giả đậm (`font-weight` không có file thì chọn trọng số khác, không dùng faux bold).
- **F5 Khoảng cách chữ** không âm quá `−0,02 em`; ký tự đóng/mở ngoặc kép dùng đúng kiểu của tiếng Việt (“ ”), dấu ba chấm `…` một ký tự, đơn vị có khoảng trắng không ngắt (`20 %`: không tách dòng).

### Tương phản và màu
- **C1 Tỉ lệ tương phản (WCAG)** giữa màu chữ và nền ngay sau nó: `≥ 4,5 : 1` cho chữ thân; `≥ 3 : 1` cho chữ `≥ 84 px` hoặc chữ đậm `≥ 64 px`. Với nền chuyển sắc hay ảnh, đo ở điểm xấu nhất dưới hộp chữ.
- **C2** Chữ ở trạng thái nghỉ có `opacity ≥ 0,85` (chữ mờ chỉ khi đang vào/ra).
- **C3** Không dùng chỉ màu để mang nghĩa (đỏ/xanh): kèm nhãn, biểu tượng hoặc vị trí. Với số liệu nhạy cảm, tránh đỏ gây hoảng khi nội dung trung tính.
- **C4** Hiệu ứng (bloom, grain, vignette, grade) không được làm chữ tụt dưới C1 sau khi áp dụng; đo trên khung đã render, không trên thiết kế.

### Tỉ lệ khung (9:16 và 16:9)
- **A1 Dựng lại, không kéo giãn.** Đổi tỉ lệ khung nghĩa là soạn lại bố cục theo hồ sơ mới: 9:16 xếp **dọc một cột** (thân nằm trong khoảng 25–70% chiều cao); 16:9 xếp **tối đa hai cột**, cột chữ rộng `≤ 45%` bề ngang, khe giữa cột `≥ 48 px`.
- **A2** Toạ độ trong code đặt theo token (`SAFE`, `VIDEO`, tỉ lệ khung) chứ không số cứng lặp lại; đổi hồ sơ chỉ sửa `theme.ts`.
- **A3** Khung dọc: chữ chính dưới `y = 0,18 H` hoặc trên `y = 0,80 H` thường nằm trong vùng nền tảng che; coi đó là vùng cấm kể cả khi tool chưa báo.
- **A4** Mọi bản xuất (9:16, 16:9) chạy riêng `check_layout.py`; không dùng kết quả bản này cho bản kia.

### Chuyển động và bố cục
- **M1** Kiểm bố cục ở **trạng thái nghỉ** và ở **đỉnh vào/ra** (spring vọt, xoay `≤ 3°`, scale lên); lỗi chỉ xảy ra lúc vào/ra dưới 3 frame thì ghi `minor`.
- **M2** Camera di chuyển không làm chữ hoặc thẻ chạm mép: tính bbox sau biến đổi camera.

## Signals
- Tốt: dừng ở bất kỳ khung nào, mắt biết nhìn đâu, không có chữ sát mép, thẻ không dính nhau, đọc hết ở tốc độ bình thường mà không phải tua lại.
- Thất bại: dấu tiếng Việt bị cắt hoặc lệch; chữ đè lên thẻ khác ở đoạn chuyển; thẻ cách mép vài px; chữ nhỏ phải phóng to mới đọc.

## Anti-patterns
- "Cho vừa" bằng cách thu nhỏ chữ dưới ngưỡng thay vì bỏ bớt chữ.
- Căn bằng mắt từng cảnh, mỗi cảnh một lề.
- Kéo giãn bản 9:16 thành 16:9 (hoặc ngược lại).
- Đo bố cục chỉ ở frame cuối của cảnh, bỏ qua lúc vào/ra.

## Interplay
Space (vùng trống cho chữ); Typography (cỡ, font); Rhythm (thời gian đứng); Motion & camera (đỉnh chuyển động); Light (grade ảnh hưởng tương phản).

## Examples
- **Ẩm thực:** thẻ công thức 9:16 rộng 900 trên khung 1080: lề 90 mỗi bên, đạt L2; thẻ thứ hai đặt cách 32 px, đạt L3.
- **Tài chính cá nhân:** con số lớn 120 px với đơn vị 36 px bên dưới; hai bậc, tỉ lệ 3,3, đạt T4.
- **Công nghệ (16:9):** hai cột, cột trái chữ rộng 40%, cột phải sơ đồ; chữ không trải qua khe giữa.

## Patterns

| Pattern | Làm gì cho người xem | Hợp khi | Không hợp khi |
| --- | --- | --- | --- |
| Lưới lề + cột chữ (token `SAFE`) | Mọi cảnh chung một lề, chữ luôn ở chỗ mắt chờ nó | Phim nhiều cảnh chữ | Cảnh cố ý phá lưới để gây sốc, ghi `why` |
| Tấm đệm chữ (plate) | Chữ đọc được trên bản đồ, ảnh | Nền nhiều chi tiết | Nền phẳng: thừa |
| Tràn viền có chủ đích | Thẻ hoặc ảnh tràn kín một cạnh, nội dung ở trong safe area | Ảnh nền, dải màu | Thẻ chứa chữ sát cạnh |

## In the toolkit
`src/theme.ts` (`SAFE`, `VIDEO`, `TYPE`); `src/fonts.ts` (họ font và bảng unicode-range); `tools/check_layout.py` (xem dưới).

### Công cụ kiểm tự động

```
python3 tools/check_layout.py source films/<slug>                      # tĩnh: cỡ chữ, line-height, font, NFC, glyph thiếu
python3 tools/check_layout.py frames films/<slug>/out/<file>.mp4 --aspect 9:16 [--every 0.5] [--save-dir DIR]
python3 tools/check_layout.py boxes layout-dump.json --aspect 9:16     # hộp từ DOM (chồng chữ, đè hình, tương phản chính xác)
```

`studio_check.py` gọi `source` và `frames` ở mỗi gate. Phạm vi và giới hạn: `source` bắt được lỗi cỡ chữ, `line-height`, font, dấu; `frames` đo trên pixel nên bắt thẻ sát viền, thẻ dính nhau, chữ tràn mép thẻ, chữ ngoài safe area, tương phản thẻ; **chồng chữ lên chữ và chữ đè chủ thể** chỉ đo chính xác được từ hộp DOM (`boxes`), còn lại QA xem contact sheet và soát tay theo T1–T3.
