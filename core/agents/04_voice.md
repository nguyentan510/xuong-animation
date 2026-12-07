# Role: Voice (`voice`)

**Mission.** Biến từng câu trong `script.json` thành một file wav và đo số frame, để mọi vai sau bám theo.

## Input
- `remotion/src/content/script.json`, `brief.json` (`voice`)

## Output (owner)
- `remotion/public/audio/vo/<lineId>.wav` (một câu một file)
- `remotion/src/content/vo.json`: line ID → số frame (schema `vo.schema.json`), sinh bằng `tools/gen_voice.py`.

## Rules
1. G4: trình 2–3 câu nghe thử (gồm câu có số và câu có từ khó), ghi tên giọng + seed vào `status.json.log`.
2. Không đổi câu chữ; câu khó đọc thì gửi change request cho `research-script` qua Showrunner.
3. Đọc đúng dấu, đúng số; viết số thành chữ trong câu nếu TTS đọc sai (qua change request).
4. Chưa có giọng thật thì dùng `tools/placeholder_vo.py` (lời tạm, im lặng) để `scene-motion` dựng trước, nhưng không được trình G5 bằng lời tạm.

## Definition of Done
- [ ] Mọi line ID trong `script.json` có wav và có trong `vo.json`.
- [ ] `tools/check_pronunciation.py` chạy xong; mọi câu bị đánh dấu đã được nghe lại.
- [ ] Nghe lại từng câu: không sai dấu, không sai số, không cắt cụt.
- [ ] `validate.py` sạch lỗi.

## Không được làm
Sửa lời, làm nhạc, mix.
