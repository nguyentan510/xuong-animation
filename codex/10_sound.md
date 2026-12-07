# 10 · Sound

**Purpose.** Dẫn nhịp và cảm xúc: giọng đọc truyền ý, nhạc giữ năng lượng, tiếng động làm vật thành thật.

## Questions
- Giọng đọc nào hợp người xem và chủ đề (tuổi, vùng miền, độ ấm, tốc độ)?
- Nhạc cần đẩy năng lượng ở đâu và lùi lại ở đâu để lời rõ?
- Vật nào cần tiếng động để người xem tin nó có thật?

## Levers
- Giọng: tên giọng, tốc độ, khoảng nghỉ, nhấn.
- Nhạc: nhịp, nhạc cụ, đoạn (intro, build, drop, calm, outro), âm lượng so với lời.
- Tiếng động: loại, âm lượng, thời điểm; im lặng có chủ đích.

## Signals
- Tốt: lời luôn rõ; cao trào nhạc rơi đúng chương cần nhấn; tiếng động khớp chuyển động.
- Thất bại: nhạc lấn lời; tiếng động trùng đúng chữ quan trọng; đọc sai dấu, sai số.

## Anti-patterns
- Cùng một bản nhạc, cùng bộ tiếng động cho mọi phim.
- Dùng âm thanh không rõ giấy phép.

## Interplay
Đi cùng Rhythm; khớp Motion và Atmosphere; Information (đọc số đúng).

## Examples
- **Ẩm thực:** tiếng dao cắt, tiếng xèo khi bơ gặp chảo nóng, nhạc gỗ nhẹ.
- **Tài chính cá nhân:** tiếng xu rơi đếm nhịp, nhạc tối giản, lùi hẳn khi đọc con số quan trọng.
- **Công nghệ:** tiếng click và tín hiệu điện tử nhỏ, nhạc điện tử nhịp đều.

## Patterns

| Pattern | Làm gì cho người xem | Hợp khi | Không hợp khi |
| --- | --- | --- | --- |
| Dry voice, saved sound (lời trần, để dành âm thanh) | Không có nhạc nền dưới lời phần lớn phim; nhạc hoặc SFX chỉ vào ở cao trào và kết. Lời rõ tuyệt đối, cao trào có lực | Lời mạnh, nhịp nhanh, nhiều thông tin | Lời chậm và có khoảng nghỉ dài: im lặng dễ thành trống |
| Platform loudness (độ to theo nền tảng) | Đo độ to tích hợp (khoảng −14 LUFS cho nền tảng video ngắn), không chỉ đo đỉnh | Mọi phim đăng nền tảng | — |

## In the toolkit
`tools/gen_voice.py` (TTS tiếng Việt), `tools/check_pronunciation.py`, `tools/gen_music.py`, `tools/gen_sfx.py` (51 tiếng tự tổng hợp), `tools/check_loudness.sh`.
