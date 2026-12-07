# 02. Workflow

Mỗi gate có một vai trình, một approver (`user`), đầu ra cụ thể và tiêu chí qua. Không gate nào mở khi gate trước chưa `approved`.

## 8 gates (workflow 2) và 6 gates (workflow 1)

`status.json.workflow = 2` bắt buộc từ phim 2: thêm **G0 Concept** trước G1 và **G2.5 Animatic** giữa G2 và G3. Phim cũ ghi `workflow: 1` (hoặc không ghi) vẫn dùng 6 gate G1–G6 và `validate.py` không đòi G0, G2.5.

| Gate | Tên | Vai trình | Đầu ra trình duyệt | Tiêu chí qua (exit criteria) |
| --- | --- | --- | --- | --- |
| G0 | Concept | showrunner | `concept.json`: câu hỏi, vì sao đáng xem, 2–3 hook, hook được chọn, điểm mới so với phim cũ | `user` chọn một hook; điểm mới nêu cụ thể; `concept.schema.json` hợp lệ |
| G1 | Brief | showrunner | `brief.json` (+ series bible nếu mở series mới) | Câu hỏi phim trả lời, người xem, nền tảng, độ dài, `domain`, `series`, `pace`, `subtitles`, ràng buộc đã rõ; **brief đủ sâu** (`brief.depth`, xem dưới) |
| G2 | Script | research-script | `beat-sheet.md`, `script.json`, `shots.json` | Mọi số liệu có nguồn; mọi `⚠` được duyệt hoặc bỏ; mỗi shot có `intent` rõ; checklist cấu trúc kể chuyện đạt (`codex/02_narrative.md`); `story-editor` đã table read, rubric nội dung ≥ 2 |
| G2.5 | Animatic | scene-motion | Animatic dựng từ `shots.json` + cue sheet + giọng tạm (`placeholder_vo.py`; công cụ sinh animatic tự động chưa có, scene-motion dựng tay bằng khung phác), `qa-report` phạm vi `animatic` | `user` duyệt nhịp và bố cục; editor đã chỉnh nhịp lần đầu; chưa vẽ thật |
| G3 | Look development | art-director | 2–3 hướng hình khác nhau (style frame + lý do theo Codex), hướng được chọn ghi vào `style-guide.md` | `user` chọn một hướng; hướng đó giải thích được bằng intent và brief |
| G4 | Voice casting | voice | 2–3 câu nghe thử, tên giọng + seed | `user` chọn giọng; đọc đúng dấu và số |
| G5 | Opening scene | scene-motion | Cảnh mở đầu có âm thanh, `qa-report` cảnh này `pass` | "Cảm giác" được duyệt trước khi dựng phần còn lại |
| G6 | Final cut | showrunner | `final.mp4`, contact sheet, `qa-report` bản cuối `pass` | `user` duyệt và chấm điểm 1–10 |

G3 và G4 chạy song song sau G2 (workflow 2: G3 sau G2.5, G4 sau G2).

## Brief đủ sâu (workflow 2)

Bài học phim cà phê (6/10, nhịp nội dung mỏng): brief chỉ nêu câu hỏi và người xem thì G2 phải tự đoán độ sâu. Từ workflow 2, `brief.json` có khối `depth` và `showrunner` không trình G1 khi thiếu:

- `promise`: một câu, người xem biết gì sau phim.
- `beats`: mỗi nhịp có `question` (người xem đang nghĩ gì), `needs` (loại ví dụ, con số hoặc chi tiết cụ thể nhịp đó phải có), `viewer_check` nếu có. Số nhịp × thời lượng phải đủ để nói sâu: ước 20–30 s mỗi nhịp.
- `misconceptions`: niềm tin sai phim lật lại.
- `scope_out`: điều cố ý không nói, kèm lý do.
- `evidence_plan`: loại nguồn cho từng cụm dữ kiện (chỉ loại nguồn, không điền số khi chưa có nguồn).
- `success_criteria`: kiểm tra được ở QA hoặc G6.

`depth` là kế hoạch điều tra, không phải dữ kiện. `research-script` biến nó thành `beat-sheet.md` có nguồn và có quyền bỏ hoặc đổi nhịp khi nguồn không đủ (ghi lý do). `validate.py` cảnh báo khi workflow 2 thiếu `depth` hoặc số nhịp lệch với thời lượng.

## Trình tự chi tiết

0. (Tuỳ chọn) Có phim tham khảo: reference study theo `core/08_reference-study.md`; pattern mới vào Codex sau khi `user` duyệt.
0b. (Workflow 2) `showrunner` lập phiếu concept với 2–3 hook khác nhau về góc tiếp cận → `concept.json` → **G0**. `brief.json` kế thừa `question` từ concept.
1. `showrunner` nhận đề bài, nạp series bible nếu thuộc series (`core/09_series.md`), nạp `domains/<slug>/README.md` (chưa có gói thì tạo từ `domains/README.md`) → `brief.json` → **G1**.
2. `research-script` nghiên cứu theo nguồn tin cậy của domain pack, viết `beat-sheet.md`, `script.json`, `shots.json` (mỗi shot một `intent`). `story-editor` đọc độc lập (table read), ghi `content_rubric` và phản biện; `research-script` sửa → **G2**.
2b. (Workflow 2) `scene-motion` sinh animatic: lập `cues` cho từng shot theo `words.json` (hoặc giọng tạm), dựng khung phác, `editor` chỉnh nhịp → **G2.5**.
3. Song song:
   - `art-director`: đọc Codex, phác **2–3 hướng hình khác nhau thật sự** (khác cách nghĩ, không chỉ khác màu) → **G3**. Sau G3 ghi `style-guide.md`, làm asset, `assets.json`. Sheet bối cảnh hoặc nhân vật chỉ làm khi phim cần.
   - `voice`: nghe thử → **G4**; sau G4 sinh wav và `vo.json`.
4. `scene-motion`: với mỗi shot, chọn lớp cần dùng qua Codex, ghi `layers` (`role`, `content`, `why`) và `skipped`; chọn công cụ trong kho năng lực (`toolkit/capabilities.json`) và ghi `tools` (`name`, `why`); ghi `cues` bám từ; dựng cảnh mở đầu → `qa` soát → **G5**; dựng phần còn lại.
4b. `editor`: một lượt riêng trong nhóm R9 (điểm cắt, chuyển cảnh, khoảng nghỉ, độ dài giữ hình, `scenes.json`); không sửa nội dung shot. Đọc `codex/11_rhythm.md`.
5. `sound-post`: nhạc theo timeline, SFX gắn vào mốc `cues`, final render, đo loudness (đã nằm trong lệnh render).
6. `qa`: chấm rubric (`07_qa-rubric.md`) + checklist kỹ thuật (`06_qa-checklist.md`) → `qa-report-<n>.json`.
   - `fail` → issue về đúng `owner` → sửa → soát lại.
   - `pass` → `showrunner` trình **G6**.
7. Sau G6: `showrunner` ghi điểm, lý do, bài học vào `status.json`, chạy `tools/score.py` để cập nhật `core/scorecard/levels.json`; bài học về lĩnh vực ghi vào mục "Lessons" của domain pack.

## Chống máy móc (anti-mechanical)

- G3 luôn có 2–3 hướng; ít nhất một hướng không giống phim trước trong cùng lĩnh vực.
- Series: signature trong bible được giữ và miễn novelty check; phần variable vẫn phải đổi.
- `showrunner` so phim mới với `examples/` và các phim cũ: nếu bố cục, ánh sáng, bối cảnh trùng phần lớn thì yêu cầu art-director đổi hướng (novelty check).
- Toolkit có preset ví dụ (`EXAMPLE_LIGHTS`…); dùng lại phải có `why` riêng cho phim này.
- Không lớp nào là bắt buộc trừ `intent`. Bỏ lớp thì ghi lý do trong `skipped`.

## Rework loop

- Mỗi gate tối đa **2 lần tự sửa**. Lần 3 `showrunner` dừng và đưa `user` quyết định.
- Issue QA trả về đúng vai gây ra, kèm shot ID và thời điểm (giây).
- Sửa ở thượng nguồn kéo theo chạy lại hạ nguồn:

| Thay đổi ở | Phải chạy lại |
| --- | --- |
| `script.json` | voice → scene-motion → sound-post → qa |
| `shots.json` (`intent`, `visual`) | art-director (nếu cần asset mới) → scene-motion → qa |
| `assets.json` | scene-motion → qa |
| `scenes.json` | sound-post → qa |

## Quy tắc tương tác

1. **Hard data only.** Giao tiếp bằng ID, đường dẫn file, thông số.
2. **Read-only upstream.** Muốn đổi file vai khác thì change request qua `showrunner`, ghi `status.json.log`.
3. **No source, no fact.** Không thêm số liệu, trích dẫn, thương hiệu, nhà cung cấp, giá ngoài `beat-sheet.md` có nguồn. Giới hạn riêng của lĩnh vực nằm trong domain pack.
4. **Producer never self-approves.**
5. **Validate before handoff.** `python3 tools/studio_check.py films/<film-slug>` (gồm `validate.py`) sạch lỗi trước mỗi gate.
6. **Versioned output.** Mỗi lần trình tăng `version`; mỗi bản phim là thư mục riêng.

## Trạng thái (`status.json`)

- Gate: `pending` → `in_progress` → `in_review` → `approved` hoặc `rework`.
- Shot × role: `todo` → `doing` → `done` (hoặc `blocked` kèm lý do).
