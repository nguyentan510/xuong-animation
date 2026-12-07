# 07. QA rubric

Rubric chấm **mức phục vụ intent** của từng lớp, không chấm theo sở thích hay theo việc "có đủ lớp chưa". Dùng cùng Codex (`codex/`) và domain pack của phim. Checklist kỹ thuật (đạt/không đạt) nằm ở `06_qa-checklist.md`.

## Thang điểm 0–3 (mỗi shot × mỗi lớp được dùng)

| Điểm | Ý nghĩa | Dấu hiệu |
| --- | --- | --- |
| 0 | Phản tác dụng | Lớp làm người xem hiểu sai, rối, hoặc cảm thấy ngược intent |
| 1 | Trang trí | Có mặt nhưng không giúp intent; bỏ đi cũng không mất gì |
| 2 | Phục vụ | Giúp intent rõ hơn; `why` hợp lý; còn chỗ làm tốt hơn |
| 3 | Kể chuyện | Lớp tự mang một phần ý nghĩa; bỏ đi thì shot yếu hẳn |

## Cách chấm

1. Đọc `intent` của shot. Xem preview hoặc contact sheet của đoạn đó, có tiếng.
2. Với mỗi lớp trong `layers`: so điều người xem thực sự thấy với `role` và `why`. Dùng mục **Signals** của trang Codex tương ứng.
3. Với mỗi lớp trong `skipped`: lý do có hợp lý không? Nếu thiếu lớp làm intent hụt, ghi issue (không cho điểm).
4. Ghi vào `qa-report.rubric`: `{ "shot", "layer", "score", "note" }`. `note` mô tả tác động lên người xem, không mô tả thông số.
5. Lớp điểm 0 → issue `major` cho vai sở hữu lớp đó. Thông tin sai (lớp `information`) luôn là `blocker`.

## Ngưỡng

| Phạm vi | Ngưỡng `pass` |
| --- | --- |
| Mỗi lớp | Không có điểm 0 |
| `intent`, `information`, `narrative` | ≥ 2 ở mọi shot |
| Trung bình toàn phim | ≥ 2,0 |

Rubric không tự quyết `verdict`; `verdict` vẫn theo luật trong `core/agents/07_qa.md` (không còn `blocker`, `major` mở). Điểm thấp nhưng không phải 0 thì ghi `minor` hoặc chỉ ghi `note`.

## Rubric nội dung (bậc "Hay")

Chấm toàn phim hoặc từng chương, thang 0–3 như trên, ghi vào `qa-report.content_rubric` (`criterion`, `score`, `note`, `stage`). `story-editor` chấm trên kịch bản ở G2 (`stage: "script"`), `qa` chấm lại trên phim ở G6 (`stage: "film"`).

| Tiêu chí | 0 | 1 | 2 | 3 |
| --- | --- | --- | --- | --- |
| `hook` | Mở bằng chào hoặc logo | Có câu hỏi nhưng người xem không quan tâm | Người xem muốn biết câu trả lời trong 3 giây đầu | Hook tự mang ý của cả phim |
| `clear` | Người xem hiểu sai | Phải xem lại mới hiểu | Hiểu ngay ở lần xem đầu | Hiểu và giải thích lại được bằng một câu |
| `new` | Lặp phim cũ | Mới ở hình, cũ ở cách kể | Có một góc nhìn hoặc dữ kiện người xem chưa biết | Đổi cách người xem nghĩ về đề tài |
| `memorable` | Quên ngay | Nhớ chung chung | Nhớ được một hình hoặc một câu | Hình và câu cùng ở lại sau vài ngày |
| `retellable` | Không kể lại được | Kể được ý lớn, mất ý chính | Kể lại được cả câu hỏi và câu trả lời | Người xem tự muốn kể |

Ngưỡng `pass`: không tiêu chí nào dưới 2 trước khi qua G2; trung bình ≥ 2,0 ở G6. Điểm dưới 2 ghi issue `major` cho `research-script` (script) hoặc vai sở hữu phần đó.

## Bố cục (không chấm điểm 0–3, chấm đạt/không đạt)

Quy chuẩn `codex/13_layout-ux.md` là hàng rào, không phải lớp chấm điểm. Mỗi vi phạm ghi thành issue `category: "layout"` kèm mã quy tắc (L1–L6, T1–T7, F1–F5, C1–C4, A1–A4, M1–M2):
- `blocker`: chữ bị cắt khỏi khung (L1 cắt), dấu tiếng Việt vỡ do thiếu glyph.
- `major`: chữ ngoài safe area, thẻ sát viền hoặc dính nhau, chữ đè chữ hoặc đè chủ thể, chữ tràn thẻ, chữ dưới sàn cỡ, tương phản dưới ngưỡng, `line-height` làm cụt dấu. Owner: `scene-motion` (bố cục, cỡ), `art-director` (font, màu), `editor` (thời gian đứng).
- `minor`: vi phạm chỉ ở đỉnh vào/ra dưới 3 frame, đệm hơi hẹp, nhãn phụ dưới 30 px.
Một lỗi `major` bố cục lặp ở ≥ 3 shot gộp thành một issue ghi danh sách shot. Lớp `space` hoặc `typography` có issue `major` bố cục thì không được chấm ≥ 2 cho shot đó.

## Chống máy móc khi chấm

- Không trừ điểm vì "ít lớp". Một shot hai lớp làm tốt hơn một shot tám lớp trang trí.
- Không cộng điểm vì giống ví dụ trong Codex hoặc `examples/`.
- Nếu nhiều shot liền nhau dùng cùng một cách (cùng bố cục, cùng chuyển động) mà intent khác nhau, ghi issue `minor` "lặp cách làm".

## Gợi ý dùng vision model

Có thể dùng vision model đọc khung hình và đề xuất điểm, nhưng QA phải xem preview có chuyển động và tiếng trước khi ghi điểm cuối.
