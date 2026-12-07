# 02 · Narrative

**Purpose.** Biến chuỗi thông tin thành một hành trình có lý do để xem tiếp: có câu hỏi, có căng thẳng, có giải đáp.

## Questions
- Câu hỏi mở đầu là gì, và người xem có thật sự muốn biết câu trả lời không?
- Người xem đang tin điều gì, và phim sẽ lật lại hay củng cố niềm tin đó?
- Mỗi chương trả lời phần nào của câu hỏi chính?
- Kết phim để lại điều gì người xem mang theo hoặc làm ngay?

## Levers
- Cấu trúc: hook → bản đồ → chương (vấn đề → vì sao → ví dụ) → áp dụng → kết; hoặc cấu trúc khác nếu hợp hơn (ngược thời gian, so sánh song song, một ngày của một người).
- Góc nhìn: người kể ẩn, người trong cuộc, chuyên gia, đồ vật "tự kể".
- Điểm lật: thông tin bất ngờ đặt ở đâu.
- Ví dụ cụ thể: chọn ví dụ người xem gặp hằng ngày.

## Signals
- Tốt: người xem đoán trước được phần tiếp theo sẽ trả lời gì nhưng vẫn muốn xem; cuối phim câu hỏi mở đầu được trả lời rõ.
- Thất bại: danh sách sự kiện nối nhau không có câu hỏi; giải đáp đến trước khi câu hỏi được đặt.

## Anti-patterns
- Mở bằng lời chào, logo, giới thiệu dài.
- Nhồi quá nhiều ý cho độ dài ngắn (bài học phim bơ bản 2: 43 giây nhưng điểm không tăng vì người xem không kịp hiểu).
- Kết bằng tóm tắt lặp lại thay vì một điều để làm.

## Checklist bắt buộc ở G2

`story-editor` và `research-script` cùng tick trước khi trình G2. Mỗi dòng phải trả lời được bằng một câu trong `script.json` (ghi mã câu vào `beat-sheet.md`).

- [ ] **Hook 3 giây:** câu đầu đặt một câu hỏi hoặc một điều lạ, không chào, không giới thiệu. Mã câu: ___
- [ ] **Câu hỏi mở:** người xem biết mình sẽ được trả lời điều gì. Mã câu: ___
- [ ] **Bản đồ:** nói trước phim đi qua mấy chặng, hoặc có dấu hiệu chặng rõ. Mã câu: ___
- [ ] **Payoff:** câu hỏi mở được trả lời rõ trước câu kết. Mã câu: ___
- [ ] **Nhịp nghỉ:** có chỗ để ý lớn ngấm (khoảng nghỉ ghi cho editor), không dồn đều. Shot: ___
- [ ] **Độ sâu mỗi nhịp:** mỗi nhịp nội dung có ít nhất một ví dụ, con số hoặc chi tiết cụ thể, không chỉ nêu tên ý. Nếu không đủ giây để nói sâu thì bớt nhịp hoặc tăng thời lượng trong brief (bài học phim cà phê: 14 shot trong 86 s nghe như lướt qua). Nhịp: ___
- [ ] **Câu kết:** để lại một điều người xem mang theo hoặc làm ngay, không tóm tắt lặp lại. Mã câu: ___

## Interplay
Sắp xếp intent của các shot; quyết định Rhythm; gợi ý khi nào Character (nếu có) xuất hiện.

## Examples
- **Ẩm thực:** mở bằng hiện tượng lạ (cùng công thức, bánh một mẻ xẹp một mẻ phồng), rồi 3 chương nguồn gốc, thành phần, khi gặp nóng.
- **Tài chính cá nhân:** theo một ngày của một người với các khoản chi nhỏ, cuối ngày mới cộng lại để lật vấn đề.
- **Giáo dục:** đặt câu đố trước, để người xem thử đoán, rồi giải bằng hình.

## Patterns
Cách làm đã thấy hiệu quả ở phim tham khảo. Mỗi mẫu là một lựa chọn có lý do, không phải khuôn.

| Pattern | Làm gì cho người xem | Hợp khi | Không hợp khi |
| --- | --- | --- | --- |
| Viewer as protagonist (người xem nhập vai) | Mở "Nếu bạn phải…", giữa phim "thế là…", kết "Chúc mừng, bạn vừa…". Người xem tự "giải" bài toán nên nhớ lâu | Đề tài là một quá trình hoặc quyết định (xây, chọn, xử lý) | Đề tài nhạy cảm (bệnh, nợ) mà nhập vai dễ gây khó chịu |
| Question chain (chuỗi câu hỏi tự trả lời) | Mỗi đoạn mở bằng một câu hỏi người xem đang nghĩ ("Khói xe đi đâu?"). Giữ người xem qua từng đoạn | Phim nhiều bước, nhiều trở ngại | Phim chỉ một ý; quá nhiều câu hỏi thành máy móc |
| One emotional conflict (một xung đột cảm xúc) | Một trở ngại có người, có cảm xúc (bị nghi ngờ, bị sập, phải tự làm). Tạo lý do để chia sẻ | Có sự kiện thật có nguồn | Phải bịa hoặc phóng đại để có kịch tính |
| Sensory payoff (kết bằng giác quan) | Kéo kiến thức về trải nghiệm thật lần tới của người xem ("lần tới đi qua…, nhớ rằng…") | Người xem sẽ gặp lại chủ đề trong đời | Chủ đề trừu tượng không có khoảnh khắc chạm |
| Series teaser (giới thiệu tập sau) | Một dòng cuối hé lộ tập sau, tạo lý do theo dõi | `brief.series` có tập tiếp theo đã chốt | Phim lẻ; hứa tập chưa có kế hoạch |

## In the toolkit
`templates/film/beat-sheet.md`; `script.json` (một câu một mã); `scenes.json` (chương, nghỉ, chuyển cảnh).
