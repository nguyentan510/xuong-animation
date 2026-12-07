# 06. QA checklist

Checklist **kỹ thuật và nội dung** (đạt/không đạt). Chất lượng sáng tạo chấm bằng rubric `07_qa-rubric.md`. Các con số dưới đây là mặc định kỹ thuật cho 9:16; brief hoặc `style-guide.md` có thể đổi, khi đó soát theo giá trị mới.

Chạy `bash tools/contact_sheet.sh` (trong thư mục remotion của phim) rồi xem từng bảng.

## Nội dung
- [ ] Mọi con số có nguồn trong `beat-sheet.md`; ý `⚠` đã duyệt hoặc bỏ
- [ ] Đúng giới hạn của domain pack (ví dụ: không thương hiệu, nhà cung cấp, giá; tài chính không phải lời khuyên đầu tư; số liệu có mốc thời gian)
- [ ] Lời dẫn và chữ trên màn hình nói cùng một điều cùng lúc
- [ ] Không bịa thành phần, thông số, trích dẫn
- [ ] Dòng nguồn trên màn hình (nếu có) khớp `sources` của shot, đọc được khi dừng hình, không che chủ thể
- [ ] Ảnh thật có `license` và `credit` trong `assets.json`; credit hiện trên màn hình khi giấy phép yêu cầu
- [ ] Không dùng lại signature của kênh khác (`core/08_reference-study.md`); tập series giữ đúng signature trong bible

## Đọc được
- [ ] Chữ đọc được trên điện thoại ở cỡ màn hình thật; đủ dấu tiếng Việt
- [ ] Chữ đứng đủ lâu để đọc hết
- [ ] Không có hai khối chữ chồng nhau (kể cả lúc chuyển động)
- [ ] Chủ thể quan trọng nằm trong safe area của nền tảng (chữ: xem mục Bố cục)
- [ ] Số đếm không hiện giá trị vô nghĩa lúc bắt đầu
- [ ] Phụ đề karaoke (nếu có): khớp lời từng từ (lệch < 0,2 s), chữ đúng chính tả theo `script.json`, từ khoá tô đúng, không đè chủ thể

## Bố cục (chi tiết và con số: `codex/13_layout-ux.md`)
- [ ] `python3 tools/check_layout.py source films/<slug>` và `frames out/<final>.mp4 --aspect <tỉ lệ>` không còn `blocker`/`major`
- [ ] L1: chữ nằm trong safe area của hồ sơ khung (9:16: trên 250, dưới 400, bên 80), kể cả đỉnh chuyển động
- [ ] L2: không thẻ nào cách mép khung trong khoảng 0 đến lề tối thiểu (48 px); thẻ tràn viền là cố ý và có ghi `why`
- [ ] L3: hai thẻ cách nhau ≥ 24 px hoặc chồng rõ ràng có thứ tự lớp
- [ ] L4: chữ không chạm hoặc tràn mép thẻ; đệm ngang ≥ 0,4 × cỡ chữ
- [ ] T1–T3: không chữ đè chữ, không chữ đè chủ thể (hình, cá, số) khi không có tấm đệm; xem từng khung dừng, cả lúc vào/ra
- [ ] T5: cỡ chữ ≥ 84 (chữ khoá), 36 (thân), 30 (nhãn phụ), không dưới 28
- [ ] F1–F3: một họ font, đủ dấu tiếng Việt, chuỗi NFC, `line-height` đủ chỗ cho dấu (thân ≥ 1,3; chữ khoá ≥ 1,15; chữ HOA có dấu ≥ 1,2)
- [ ] C1: tương phản chữ/nền ≥ 4,5:1 (≥ 3:1 cho chữ ≥ 84 px), đo trên khung đã render
- [ ] A1: bản 9:16 và 16:9 là hai bố cục riêng, mỗi bản chạy `check_layout.py` riêng

## Hình và chuyển động
- [ ] Vật chuyển động đúng chức năng thật
- [ ] Không vật nào bị cắt mép ngoài ý muốn; nền không lộ mép khi camera di chuyển
- [ ] Không có khung trống ngoài ý muốn
- [ ] Chuyển cảnh không che lời đang đọc (`tail` ≥ độ dài chuyển cảnh sau)
- [ ] Ánh sáng, bóng đổ nhất quán trong cùng một không gian
- [ ] Nhân vật (nếu có): đúng thiết kế đã duyệt, tư thế tự nhiên, hành động khớp lời
- [ ] 3D (nếu có): không cắt khung, màu không nhạt
- [ ] Chèn nhanh hoặc nhấp nháy không quá 3 lần mỗi giây (an toàn cho người nhạy cảm ánh sáng)

## Âm thanh
- [ ] Đỉnh âm lượng < −1 dB và độ to tích hợp gần đích nền tảng (mặc định −14 LUFS ± 2) (`check_loudness.sh`)
- [ ] Lời rõ hơn nhạc; SFX không trùng chữ quan trọng
- [ ] Nhạc kết thúc tự nhiên, không cắt cụt; nếu chọn lời trần không nhạc nền thì khoảng lặng là cố ý, không có tiếng rè
- [ ] Không câu nào đọc sai dấu hoặc số (`check_pronunciation.py` + nghe lại)

## Kỹ thuật
- [ ] `python3 tools/validate.py films/<slug>` không lỗi
- [ ] `npm run check` (tsc + eslint) không lỗi
- [ ] Độ dài phim đúng brief (± 10%)
- [ ] Định dạng xuất đúng brief (mặc định MP4 H.264, 30 fps, AAC)
