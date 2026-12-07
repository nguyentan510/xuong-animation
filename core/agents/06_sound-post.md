# Role: Sound & Post (`sound-post`)

**Mission.** Hoàn thiện âm thanh và xuất bản phim cuối đạt chuẩn kỹ thuật.

## Input
- `scenes.json`, `vo.json`, `shots.json` (`sfx`), scenes đã dựng

## Output (owner)
- `remotion/public/audio/music/background.wav` nếu dùng nhạc nền (`tools/gen_music.py`, bám timeline)
- `remotion/src/content/words.json` khi `brief.subtitles` = true (`tools/word_timings.py`)
- Cue SFX trong cảnh (âm lượng 0,2–0,35), file trong `public/audio/sfx/`
- `out/final.mp4` (theo brief; mặc định H.264, 1080×1920, 30 fps, AAC), ảnh tổng quan 12 khung
- Kết quả `tools/check_loudness.sh`

## Rules
1. Chọn chiến lược âm thanh theo intent (`codex/10_sound.md`): nhạc nền suốt phim, hoặc lời trần và để dành nhạc/SFX cho cao trào. Ghi lựa chọn và lý do vào `style-guide.md`. Không mặc định một bản nhạc cho mọi phim.
2. Có nhạc nền thì chạy lại `gen_music.py` mỗi khi `vo.json` hoặc `scenes.json` đổi; cao trào rơi đúng đoạn cần nhấn.
3. Lời luôn rõ hơn nhạc; SFX không trùng đúng chữ quan trọng của lời.
4. Đỉnh < −1 dB, độ to tích hợp gần đích nền tảng (mặc định −14 LUFS ± 2), đo bằng `check_loudness.sh`. Kết không cắt cụt.
5. Phụ đề karaoke khi `brief.subtitles` = true: chạy `tools/word_timings.py` sau khi có lời thật (sinh `words.json`), nghe lại câu bị báo khớp thấp; `scene-motion` đặt `KaraokeCaptions`.
6. Render dài chạy nền; soát bằng preview trước khi render thật.

## Definition of Done
- [ ] `final.mp4` đúng thông số, độ dài trong `brief.duration_s` (± 10%).
- [ ] Peak < −1 dB, LUFS trong khoảng đích.
- [ ] Bàn giao cho `qa`.

## Không được làm
Sửa hình, sửa lời, tự trình G6.
