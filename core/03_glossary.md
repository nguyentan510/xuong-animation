# 03. Glossary

Quy ước: cột 1 là thuật ngữ chuẩn dùng trong file, code và trao đổi giữa các vai. Mô tả bằng tiếng Việt.

## Kiến trúc khung

| Term | Mô tả |
| --- | --- |
| Core | Tầng ổn định: vai, gate, data contract, schema, rubric; không phụ thuộc lĩnh vực |
| Layer Codex | Bộ trang dạy agent ý nghĩa, nhiệm vụ, câu hỏi và tín hiệu của từng lớp (`codex/`) |
| Domain pack | Gói kiến thức một lĩnh vực: phạm vi, nguồn tin cậy, giới hạn, khán giả, từ vựng hình, bẫy, bài học (`domains/<slug>/`) |
| Toolkit | Dụng cụ code tuỳ chọn (Remotion, giọng, nhạc, soát lỗi); không phải luật |
| Example | Bản minh hoạ cách nghĩ (`examples/`); không sao chép thành quy ước |
| Intent | Điều người xem cần hiểu, cảm thấy hoặc làm sau một shot; mọi lớp phục vụ nó |
| Why | Lý do một lớp được dùng, nối về intent; bắt buộc trong `layers` |
| Skipped | Lớp không dùng ở một shot, kèm lý do |
| Rubric | Thang 0–3 chấm mức một lớp phục vụ intent (`core/07_qa-rubric.md`) |
| Direction | Một hướng hình ở G3; luôn trình 2–3 hướng khác nhau |
| Novelty check | Kiểm phim mới có lặp lại hướng hình của ví dụ hoặc phim cũ không |
| Anti-mechanical | Các biện pháp chống sinh nội dung rập khuôn: nhiều hướng, why, preset chỉ là ví dụ |
| Pattern | Cách làm đã thấy hiệu quả, ghi trong mục Patterns của trang Codex kèm khi hợp và khi không hợp; là lựa chọn, không phải khuôn |
| Reference study | Phân tích phim tham khảo theo lớp Codex, đánh dấu [QS] quan sát / [SL] suy luận, rút pattern (`core/08_reference-study.md`) |
| Signature | Thành phần bản sắc giữ qua mọi tập của một series; của kênh khác thì không dùng lại |
| Series bible | File định nghĩa format series: promise, signature, variable, danh sách tập (`series/<slug>/bible.md`) |
| Variable | Phần phải đổi giữa các tập series |
| Preset | Bộ giá trị mẫu trong toolkit (ví dụ `EXAMPLE_LIGHTS`); chỉ là ví dụ, dùng lại phải có why |

## Vai và tổ chức

| Term | Mô tả |
| --- | --- |
| Role | Một vai trong đội, có phạm vi việc và file được ghi riêng |
| Showrunner | Vai điều phối: nhận đề bài, giữ trạng thái, mở khoá gate, không sáng tác nội dung |
| Research & Script | Vai nghiên cứu nguồn và viết kịch bản, lời dẫn, shot list |
| Art Director | Vai giữ luật thẩm mỹ, làm style frame và asset |
| Voice | Vai lồng tiếng bằng TTS, đo độ dài từng câu |
| Scene & Motion | Vai dựng cảnh và chuyển động trong Remotion |
| Sound & Post | Vai làm nhạc, SFX, mix và xuất phim |
| QA | Vai soát lỗi độc lập; chỉ báo lỗi, không sửa |
| Approver | Người có quyền duyệt gate; ở đây là người đặt hàng (`user`) |
| Owner | Vai duy nhất được ghi một file, hoặc vai chịu trách nhiệm sửa một issue |

## Quy trình

| Term | Mô tả |
| --- | --- |
| Gate | Cổng duyệt; bước sau chỉ mở khi gate trước `approved` |
| Exit criteria | Tiêu chí phải đạt để qua gate |
| Handoff | Bàn giao file từ vai này sang vai khác |
| Data contract | Quy định cấu trúc file bàn giao (tên, vị trí, schema, owner) |
| Source of truth | Nơi duy nhất được coi là đúng cho một loại dữ liệu |
| Rework loop | Vòng sửa khi gate hoặc QA không đạt |
| Max attempts | Số lần tự sửa tối đa mỗi gate (= 2), quá thì chuyển `user` |
| Change request | Yêu cầu đổi file của vai khác, gửi qua Showrunner |
| Definition of Done (DoD) | Danh sách điều kiện để một vai coi việc của mình là xong |
| Roadmap step | Một bước của lộ trình (`core/04_roadmap.md`) |

## Nội dung và kịch bản

| Term | Mô tả |
| --- | --- |
| Brief | Đề bài: câu hỏi phim trả lời, người xem, nền tảng, độ dài, ràng buộc |
| Hook | Đoạn mở ngắn giữ người xem ở lại; cách làm tuỳ intent |
| Beat sheet | Kịch bản dạng bảng nhịp: thời gian, hình, lời, chữ khoá, nguồn |
| Line | Một câu lời dẫn, có line ID (`01a`), là đơn vị nhịp |
| Voice-over (VO) | Lời dẫn đọc bằng giọng |
| Karaoke captions | Phụ đề từng từ: cụm 3–5 từ, từ chưa đọc mờ, từ đang đọc sáng, từ khoá tô màu; cần `words.json` |
| Word timings | Mốc thời gian từng từ của lời (`words.json`), sinh bằng `tools/word_timings.py` (faster-whisper + căn theo `script.json`) |
| Source line | Dòng nguồn nhỏ trên màn hình, đổi theo đoạn (`shots.json` → `source_line`) |
| Real anchor | Ảnh thật (thường khung polaroid) chen vào hoạt hình để neo sự thật; cần `license`, `credit` |
| Pace | Tốc độ đọc, âm tiết/giây (`brief.pace`); `validate.py` báo tốc độ thực tế |
| Viewer as protagonist | Kể chuyện để người xem nhập vai người giải quyết vấn đề |
| Question chain | Mỗi đoạn mở bằng một câu hỏi người xem đang nghĩ |
| Keyword chip | Chữ khoá trên màn hình, ngắn (≤ 4 từ), đọc được và đứng đủ lâu |
| Source tag | Mã nguồn `[N1]` gắn với số liệu trong kịch bản |
| Flag (⚠) | Ý chưa chắc chắn, cần người duyệt xác nhận hoặc bỏ |
| Shot | Một cú máy: hình chính minh hoạ một hoặc vài câu, có shot ID (`SH01`) |
| Shot list | Danh sách shot trong `shots.json` |
| Scene | Nhóm câu/shot liên tiếp trong một khung cảnh, có scene ID (`S1-Hook`) |
| Chapter | Một phần lớn của phim |
| CTA (call to action) | Lời kêu gọi ở cuối (lưu, chia sẻ, theo dõi) |

## Hình ảnh

| Term | Mô tả |
| --- | --- |
| Style guide | Mặc định kỹ thuật + bản sắc của hướng hình đã chọn cho một phim |
| Style frame | Một khung hình mẫu hoàn chỉnh để duyệt phong cách trước khi dựng |
| Asset | Tài nguyên dùng trong phim: SVG, component, ảnh, model 3D, âm thanh |
| Reference (ảnh tham chiếu) | Ảnh thật có giấy phép hoặc ảnh AI dùng để vẽ SVG theo, nằm ở `art/ref/`, không đưa vào phim |
| Hero prop | Vật chính của một shot cận; khi intent nằm ở chất liệu có thể dựng 3D (`model3d`) trên nền SVG bake |
| Baked card | Lớp SVG đã bake ra PNG, đặt thành tấm phẳng trong cảnh 3D (`BakedCard`) để có parallax thật và được thuỷ tinh khúc xạ |
| Safe area | Vùng không bị giao diện nền tảng che; mặc định 9:16 chừa 250 px trên, 400 px dưới, 80 px hai bên |
| Aspect ratio | Tỉ lệ khung (mặc định 9:16, 1080×1920) |
| Transition | Chuyển cảnh, chọn theo nhịp kể (toolkit có `slide`, `pushCut`, `wipe`, `fade`…) |
| Tail | Số frame giữ lại sau câu cuối của cảnh, ≥ độ dài transition |
| Gap | Khoảng nghỉ sau mỗi câu (frame) |
| Motion | Chuyển động của vật, phải đúng chức năng thật |
| Character | Người hoặc linh vật; tuỳ chọn, chỉ khi `brief.characters = true` |
| Lip-sync | Khớp khẩu hình nhân vật với lời (nhánh tuỳ chọn) |
| Stage | Khung dựng cảnh nhiều lớp theo độ sâu, có camera, parallax, depth of field |
| Layer (Codex) | Một khía cạnh ý nghĩa của shot: intent, narrative, information, space, light, surface, atmosphere, motion-camera, typography, sound, rhythm, character; danh sách mở |
| Depth layer (toolkit) | Một lớp hình theo độ sâu trong `Stage` (hậu, trung, tiền cảnh…); là dụng cụ của lớp `space` |
| Depth | Hệ số parallax của lớp: 0 = đứng yên, 1 = mặt phẳng chủ thể, > 1 = tiền cảnh |
| Depth of field (DOF) | Lớp càng xa mặt nét càng mờ |
| Parallax | Các lớp dịch với tốc độ khác nhau khi camera di chuyển, tạo chiều sâu |
| Key light | Nguồn sáng chính có hướng của cảnh |
| Fill / Rim light | Sáng phụ làm dịu bóng / viền sáng phía ngược key |
| Contact shadow | Bóng tối đậm ngay chỗ vật chạm mặt phẳng |
| Cel shading | Tô 3 tông rõ ràng: base, shadow, highlight |
| Material | Chất liệu bề mặt (toolkit có `mat-*` mẫu) |
| Color grade | Phủ tông màu thống nhất toàn phim |
| Vignette | Tối dần ở mép khung để dẫn mắt vào giữa |
| Bokeh | Đốm sáng tròn mờ của đèn ở hậu cảnh |
| Context | Đặt chủ thể vào hoàn cảnh sử dụng thật khi intent cần; một lựa chọn, không phải luật |
| Location / setting | Bối cảnh dùng lại được (ví dụ `cafe-window`) |
| Location sheet | Bảng một bối cảnh dùng lại nhiều shot (tuỳ chọn) |
| Character sheet | Bảng thiết kế nhân vật (chỉ khi có nhân vật) |
| Look development | G3: trình 2–3 hướng hình, `user` chọn một |
| Rig | Khung xương điều khiển nhân vật |
| IK (inverse kinematics) | Cho vị trí bàn tay, tự tính góc vai và khuỷu |
| Pose key | Khoá tư thế tại một frame, nội suy giữa các khoá |

## Âm thanh và hậu kỳ

| Term | Mô tả |
| --- | --- |
| TTS (text-to-speech) | Chuyển chữ thành giọng đọc |
| Voice casting | Chọn giọng qua 2–3 câu nghe thử |
| SFX | Hiệu ứng âm thanh ngắn |
| Music cue | Đoạn nhạc theo cảnh: `intro`, `build`, `drop`, `calm`, `outro` |
| Mix | Cân âm lượng lời, nhạc, SFX |
| Loudness / peak | Độ to tích hợp (LUFS, mặc định −14 cho nền tảng ngắn) và đỉnh (dưới −1 dB) |
| LUFS | Đơn vị đo độ to cảm nhận, dùng để chuẩn hoá theo nền tảng |
| Dry voice | Lời không có nhạc nền bên dưới; âm thanh để dành cho cao trào |
| Continuous camera | Nối các ý bằng chuyển động máy liền mạch thay vì cắt cảnh |
| Mascot | Linh vật tối giản; có thể đổi vai bằng phụ kiện, nhân bản thành tập thể |
| Render | Xuất phim từ code ra MP4 |
| Preview render | Bản xuất thu nhỏ (`--scale=0.3`) để soát nhanh |
| Final cut | Bản phim cuối trình duyệt |
| Contact sheet | Bảng khung hình (1 khung/giây) để soát bằng mắt |

## Kỹ thuật

| Term | Mô tả |
| --- | --- |
| Remotion | Thư viện React để làm video bằng code |
| Composition | Một video đăng ký trong Remotion (`Film`, cảnh lẻ trong folder `Scenes`) |
| Frame | Đơn vị thời gian; 30 fps = 30 frame mỗi giây |
| `scenePlan()` | Hàm trả về frame bắt đầu/kết thúc từng câu trong cảnh |
| Schema | Định nghĩa cấu trúc JSON, dùng để validate |
| Validate | Chạy `tools/validate.py` kiểm tra schema và tham chiếu chéo |
| Seed | Số cố định cho hàm ngẫu nhiên, để render lại cho ra giống hệt |

## Naming convention (quy ước đặt tên)

Mọi tên file, thư mục, ID và trường JSON viết tiếng Anh, chữ thường, không dấu. Nội dung bên trong (lời dẫn, mô tả, ghi chú) viết tiếng Việt.

| Loại | Quy ước | Ví dụ |
| --- | --- | --- |
| Tài liệu, dữ liệu, asset, SFX | kebab-case | `beat-sheet.md`, `qa-report.schema.json`, `milk-can.svg`, `whoosh-in.wav` |
| Tài liệu có thứ tự | `NN_` + kebab-case | `02_workflow.md`, `04_voice.md` |
| Script Python, shell | snake_case | `check_pronunciation.py`, `contact_sheet.sh` |
| Component React | PascalCase | `Camera2D.tsx`, `S1Hook.tsx` |
| Module TypeScript khác | camelCase | `timing.ts`, `tokens.ts` |
| Thư mục phim | `films/<film-slug>`, kebab-case | `films/butter-vs-margarine` |
| Line ID | 2 số + chữ (tùy chọn) | `01a`, `02` |
| Shot ID | `SH` + 2–3 số | `SH01` |
| Scene ID | `S` + số + `-` + PascalCase | `S1-Hook`, `S3-Explain` |
| Issue ID | `QA-` + 3 số | `QA-007` |
| Composition | PascalCase | `Film`, `Scene-S1`, `Gallery` |

## File chính

| File | Ý nghĩa |
| --- | --- |
| `script.json` | Script lines: line ID → câu lời |
| `scenes.json` | Scene plan: danh sách scene, line, gap, tail, transition, music cue |
| `vo.json` | VO durations: line ID → số frame |
| `beat-sheet.md` | Beat sheet cho người đọc |

## Đối chiếu tên cũ (phim bơ, gói kit)

| Tên cũ | Tên mới |
| --- | --- |
| `loi-dan.json` | `script.json` |
| `canh.json` | `scenes.json` |
| `kich-ban.md` | `beat-sheet.md` |
| `tools/am_thanh.py` | `tools/audio_lib.py` |
| `tools/tam_vo.py` | `tools/placeholder_vo.py` |
| `tools/soat_khung.sh` | `tools/contact_sheet.sh` |
| `tools/kiem_am_luong.sh` | `tools/check_loudness.sh` |
| `music/nhac-nen.wav` | `music/background.wav` |
| Composition `Phim`, folder `Canh`, `ThuVien` | `Film`, `Scenes`, `Gallery` |
| SFX tiếng Việt (`whoosh-vao`, `lat-the`, `dao-xoet`…) | Tên tiếng Anh (`whoosh-in`, `card-flip`, `knife-slice`…), danh sách trong `toolkit/remotion-template/tools/audio_lib.py` |
