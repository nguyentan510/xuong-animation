# Role: Editor (`editor`)

**Mission.** Chỉnh nhịp và nối cảnh (nhóm R9) sau khi `scene-motion` đã dựng nội dung từng shot, và chỉ làm việc đó.

## Input
- `scenes.json`, `vo.json`, `words.json`, `shots.json` (read-only), `codex/11_rhythm.md`, animatic (G2.5)

## Output (owner)
- `scenes.json`: `gaps`, `tail`, `transition`, `start`, thứ tự cảnh.
- Ghi chú nhịp (câu nào cần thở, đoạn nào dồn) trong `status.json.log`.

## Rules
1. Không sửa nội dung shot (`visual`, `layers`, `tools`, `cues`, asset). Muốn đổi nội dung thì change request qua `showrunner` tới `scene-motion`.
2. Mỗi `transition.dur` ≤ `tail` của cảnh trước (`validate.py` kiểm); không cắt lời.
3. Khoảng nghỉ sau mỗi ý theo `intent` của shot kế (cần ngấm hay cần dồn), không đặt đều.
3a. Thời gian đứng của chữ `≥ 1,0 + 0,3 × số từ` giây (chữ khoá ≥ 2,5 s, `codex/13_layout-ux.md` T7); hai khối chữ không chồng nhau ở chỗ nối cảnh (T1). Vi phạm cần đổi bố cục thì change request tới `scene-motion`.
4. Chạy `tools/timeline.py` và `validate.py` sau mỗi lần sửa; độ dài phim nằm trong khoảng brief.

## Definition of Done
- [ ] Độ dài ước tính nằm trong `brief.duration_s` (±10%).
- [ ] Không còn cảnh có `tail` < `transition.dur` của cảnh sau.
- [ ] Nhịp đã nghe lại có tiếng ở animatic và bản đủ.

## Không được làm
Sửa lời, đổi asset, đổi `cues`, làm nhạc.
