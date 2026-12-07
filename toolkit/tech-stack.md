# Tech stack

Danh mục công nghệ đã dùng qua 3 bản phim "bơ lạt vs bơ thực vật" và gói kit, tổ chức lại theo lớp (layer) và theo vai. Mọi thứ đều miễn phí hoặc mã nguồn mở; giấy phép ghi ở cột cuối. Bộ code dùng chung nằm ở `toolkit/remotion-template/`. Mọi thứ ở đây là **dụng cụ tuỳ chọn**; cách chọn dụng cụ theo intent nằm trong `codex/`.

Trạng thái: **core** = dùng mặc định cho mọi phim · **optional** = bật khi cần · **legacy** = đã thay bằng cách khác, giữ để tham khảo.

## Danh mục theo lớp

| Layer | Technology (version) | Dùng cho | Vai chính | Đã dùng ở | Status | License |
| --- | --- | --- | --- | --- | --- | --- |
| Runtime | Node.js 20.19+ / 22.13+, npm | Chạy Remotion, script Node | scene-motion | v1–v3 | core | MIT |
| Runtime | Python 3.10+, numpy, soundfile, scipy | TTS, nhạc, SFX, công cụ | voice, sound-post, qa | v1–v3 | core | BSD / PSF |
| Render engine | Remotion 4.0.548 (`remotion`, `@remotion/cli`) | Dựng phim bằng React theo frame, Studio xem trước, render MP4 | scene-motion, sound-post | v1–v3 | core | Remotion License (miễn phí cho cá nhân và công ty ≤ 3 người) |
| UI | React 19.3.1, TypeScript 5.9.3 | Viết cảnh và component | scene-motion | v1–v3 | core | MIT / Apache-2.0 |
| Bundler | Rspack (`Config.setRspack(true)`) | Bundle nhanh khi render | scene-motion | v1–v3 | core | MIT |
| Transitions | `@remotion/transitions` | `slide`, `pushCut`, `wipe`, `fade` qua `TransitionSeries` | scene-motion | v2, v3, kit | core | Remotion License |
| Transitions | `SceneTransition` tự viết | `zoomThrough`, `zoomOut`, `knifeWipe`, `iris` | scene-motion | v1 | optional (tránh `iris`) | trong dự án |
| Vector paths | `@remotion/paths` (`evolvePath`) | Vẽ dần nét (dao, gạch, viết tay) | scene-motion | v1–v3 | core | Remotion License |
| Hand-drawn | roughjs 4.6.6 | Nét vẽ tay có seed cố định | art-director, scene-motion | v1, style frame | core (từ toolkit) | MIT |
| Morphing | flubber 0.4.2 | Biến hình giữa hai path SVG | scene-motion | v1 | optional | MIT |
| 3D | three 0.187, `@react-three/fiber` 9.8.2, `@remotion/three`, renderer `swangle` | Khối 3D (bơ tan chảy, cắt mặt cắt) | scene-motion | v2, v3 | optional | MIT / Remotion License |
| Hero prop 3D | `src/stage3d`: `BakedCard`, `StudioEnv`, `OrbitRig`, `GlassShell` (thân trong mờ + Fresnel), `LayeredLiquid` (lớp + `mix`), `IceCubes`, `Condensation`; `tools/bake_backdrop.py` (Pillow) | Vật thuỷ tinh, chất lỏng, đá trên nền SVG bake; khoảng 2 giây/khung ở 1080x1920 | art-director, scene-motion | cà phê Sài Gòn (demo) | optional | trong dự án |
| Fonts | Be Vietnam Pro (`@fontsource`, nhúng `public/fonts`), `@remotion/fonts` | Một họ font, đủ dấu tiếng Việt, render không cần mạng | art-director | v1–v3 | core | SIL OFL |
| Media | `@remotion/media` (`Audio`) | Phát lời, nhạc, SFX trong composition | sound-post | v1–v3 | core | Remotion License |
| Content data | `script.json`, `vo.json`, `scenes.json` + `timing.ts` (`scenePlan`) | Lời từng câu, hình bám lời | research-script, voice, scene-motion | v3, kit | core | trong dự án |
| Content data | `film.json` + Zod 4.6.7 (`schema.ts`), shot có `durationInFrames` cố định | Nội dung một file, frame cố định | — | v1 | legacy | MIT |
| Data contract | JSON Schema + `tools/validate.py` | Kiểm file bàn giao, tham chiếu chéo, ước tính độ dài | mọi vai | XUONG ANIMATION | core | trong dự án |
| TTS | VieNeu-TTS v3 Turbo (CPU, ONNX), giọng "Hải Đăng", seed 0 | Lời dẫn tiếng Việt, một câu một file | voice | v1–v3 | core | Apache-2.0 (giọng có sẵn dùng thương mại, cần ghi nguồn) |
| ASR | faster-whisper (model `small`, CPU int8) | Kiểm phát âm, mốc từng từ cho phụ đề karaoke, phân tích phim tham khảo | qa, voice | v1, toolkit | optional | MIT |
| Music | Tổng hợp bằng numpy (`gen_music.py`, `audio_lib.py`): marimba, pizz, bass, pad, piano, trống, 100 BPM | Nhạc nền bám mốc cảnh, có rise + crash ở `drop` | sound-post | v1–v3 | core | tự sản xuất |
| SFX | `gen_sfx.py`: 51 tiếng tự tổng hợp (sine + nhiễu) | Tiếng động UI, bếp, chất lỏng, thiên nhiên | sound-post | v1–v3 | core | tự sản xuất |
| Subtitles | `Karaoke`, `Subtitle` (v1) | Phụ đề chạy theo từ | sound-post | v1 | optional (chỉ khi brief yêu cầu) | trong dự án |
| Audio QC | ffmpeg `ebur128` (LUFS) + `volumedetect` (đỉnh), `check_loudness.sh`; hạ `volume=-2dB` khi cần | Đỉnh < −1 dB | sound-post, qa | v2, v3, kit | core | LGPL/GPL |
| Visual QC | `contact_sheet.sh` (contact sheet 1 khung/giây), `remotion still` | Soát chữ chồng, cắt mép, vật xoay sai | qa | v3, kit | core | trong dự án |
| Code QC | ESLint 10 + `@remotion/eslint-config-flat`, `tsc --noEmit`, Prettier 3.8 | Lỗi code, quy tắc Remotion | scene-motion, qa | v1–v3 | core | MIT |
| Depth layers & light | `src/stage`: `Stage`, `Layer` (depth, parallax, DOF tự động), `LightSetup` + `EXAMPLE_LIGHTS` (ví dụ), `KeyGlow`, `LightRays`, `Grade`, `FilmGrain`, `MaterialDefs`, `ContactShadow`, `Steam`, `DustMotes`, `Bokeh` | Cảnh nhiều lớp có ánh sáng, chất liệu, không khí | art-director, scene-motion | XUONG ANIMATION | core | trong dự án |
| Captions & anchors | `src/kit/captions.tsx` (`KaraokeCaptions`, `HookTitle`), `src/kit/anchors.tsx` (`SourceLine`, `PhotoCard`), `tools/word_timings.py` (faster-whisper + căn theo `script.json` → `words.json`) | Phụ đề từng từ, tiêu đề câu hỏi, dòng nguồn, ảnh thật | scene-motion, sound-post | XUONG ANIMATION | optional | trong dự án |
| Mascot | `src/character/Mascot.tsx`: linh vật khối đổi phụ kiện, nhân bản | Nhiều vai ngắn, tập thể | art-director, scene-motion | XUONG ANIMATION | optional | trong dự án |
| Characters | `src/character`: rig SVG, IK 2 khớp, pose key, chớp mắt, biểu cảm, palette 3 tông | Nhân vật 2D toàn thân (chưa lip-sync), chỉ khi brief yêu cầu | art-director, scene-motion | XUONG ANIMATION | optional | trong dự án |
| Style frames | Script Node + roughjs → SVG → PNG (`04_style/src/gen.js`) | Khung mẫu và style sheet trước khi dựng | art-director | v1 | optional | trong dự án |
| Orchestration | Claude Code | Viết kịch bản, code cảnh, chạy render, soát | showrunner (điều phối) | v1–v3 | core | — |

## Tiến hoá qua 3 bản

| | Bản 1 (111 s) | Bản 2 (43 s) | Bản 3 (99 s) | Toolkit hiện tại |
| --- | --- | --- | --- | --- |
| Nội dung | `film.json` + Zod, frame cố định mỗi shot | Viết thẳng trong cảnh | `script.json` + `vo.json`, `plan()` trong `kit3.tsx` | `script.json`, `vo.json`, `scenes.json`, `shots.json`, `assets.json` + schema |
| Nhịp | Shot tự kéo dài nếu lời dài hơn | Cố định | Hình bám frame bắt đầu của câu | `scenePlan(id).at[lineId]`, `timeline.py` tính y hệt |
| Hình | SVG + roughjs, thư viện 14 component | Mở đầu 3D (bơ tan chảy) | SVG phẳng + 3D | Kit + thư viện motion của bản 1 |
| Chữ | Phụ đề karaoke | Chữ khoá lớn | Chữ khoá ≥ 84 px | Như bản 3 |
| Nhạc | `gen_audio.py` | `gen_music_v2.py` | `gen_music_v3.py` + `v3_timeline.py` | `gen_music.py` đọc `scenes.json` |
| Soát | Xem tay | Xem tay | Contact sheet + `volumedetect` | + `validate.py`, `check_pronunciation.py`, `npm run check` |

Bài học kỹ thuật: mỗi bản phải viết lại script nhạc và timeline vì nhịp nằm trong code. Toolkit gom về một nguồn (`scenes.json` + `vo.json`) để đổi lời không phải sửa tay mốc thời gian.

## Tổ chức trong dự án này

```
xuong-animation/toolkit/remotion-template/
  src/kit/         timing.ts (scenePlan), ui.tsx (Chip, ChapterBadge, FactCard, Bar), audio.tsx (Vo, Sfx), Block.tsx, Paper.tsx
  src/library/     thư viện motion port từ bản 1 (bảng dưới), tokens.ts lấy màu từ theme.ts
  src/stage/       Stage, Layer, lighting (LightSetup, EXAMPLE_LIGHTS), materials, effects (cách dùng theo lớp: codex/)
  src/stage3d/     BakedCard, StudioEnv, OrbitRig, GlassShell, Condensation, LayeredLiquid, IceCubes (Hero prop 3D trên nền SVG bake)
  src/character/   Character (rig 2D), rig.ts (IK, poseAt, blink), palette.ts
  src/examples/    CafeScene.tsx: minh hoạ, không phải quy ước (Studio → Dev → ExampleCafe)
  src/dev/         Gallery.tsx: trang thử thư viện (Studio → Dev → Gallery)
  src/content/     script.json, scenes.json, vo.json (+ shots.json, assets.json khi làm phim)
  tools/           gen_voice.py, placeholder_vo.py, gen_music.py, gen_sfx.py, audio_lib.py, timeline.py,
                   contact_sheet.sh, check_loudness.sh, check_pronunciation.py
```

### Thư viện motion (`src/library`)

| Component | Chức năng | Dùng khi |
| --- | --- | --- |
| `Camera2D` | Máy quay 2D: đẩy, lùi, lia, xoay, rung theo keyframe | Dẫn mắt người xem vào chi tiết |
| `Parallax`, `ParallaxLayer` | Nhiều lớp dịch theo độ sâu, làm mờ tiền cảnh | Cảnh đồng cỏ, bếp có chiều sâu |
| `DrawPath` | Vẽ dần một path, có thể chuyển sang nét roughjs | Nét dao, gạch chân, mũi tên |
| `MorphShape` | Biến hình nhiều khoá + nội suy màu (flubber) | Biến đổi vật này thành vật kia |
| `RoughShape`, `roughOptions`, `roughPaths` | Vẽ hình bất kỳ bằng roughjs, seed cố định | Asset vẽ tay ngay trong cảnh |
| `StackedBar`, `VerticalScale` | Cột phân tầng có số chạy, thang đo dọc (nhiệt kế) | Tỉ lệ thành phần, nhiệt độ |
| `KineticText` | Chữ hiện từng từ, nhấn màu | Tiêu đề, câu nhấn |
| `Subtitle` | Khối chữ trong safe area, tự biến mất trước cuối shot | Chú thích ngắn |
| `SceneTransition` | `fade`, `zoomThrough`, `zoomOut`, `knifeWipe`, `iris` | Chuyển cảnh đặc biệt ngoài `@remotion/transitions` |
| `PaperTexture` | Texture giấy + vignette tĩnh | Nền giấy |
| `rand`, `shakeOffset` | Ngẫu nhiên xác định, rung máy | Mọi chỗ cần ngẫu nhiên |

Không port: `Karaoke`, `VoiceTrack`, `SfxTrack`, `HeadlineCard` (gắn với `film.json` của bản 1; kit đã có `Vo`, `Sfx`). Cảnh và asset riêng của phim bơ (`src/v2`, `src/v3`, `public/art`) giữ ở thư mục phim gốc làm mẫu tham khảo.

## Công nghệ theo vai

| Vai | Công cụ và lệnh |
| --- | --- |
| showrunner | `tools/validate.py films/<slug>`, `status.json` |
| research-script | `beat-sheet.md`, `script.json`, `shots.json`, `validate.py` |
| art-director | `theme.ts`, `fonts.ts`, roughjs, SVG trong `public/art` (vẽ theo ảnh tham chiếu trong `art/ref/`), `src/library`, `src/stage3d` cho Hero prop, `npx remotion still` cho style frame |
| voice | `.venv-tts/bin/python tools/gen_voice.py [lineId…]`, `tools/placeholder_vo.py`, `tools/check_pronunciation.py` |
| scene-motion | `npx remotion studio`, `src/kit`, `src/library`, `@remotion/transitions`, `@remotion/three`, `python3 tools/timeline.py`, `npm run check` |
| sound-post | `python3 tools/gen_music.py`, `tools/gen_sfx.py`, `npx remotion render src/index.ts Film out/final.mp4` (3D thêm `--gl=swangle`), `bash tools/check_loudness.sh` |
| qa | `validate.py`, `npm run check`, `bash tools/contact_sheet.sh`, `tools/check_pronunciation.py`, `core/06_qa-checklist.md`, `core/07_qa-rubric.md` |

## Mở rộng

Đã làm trong đợt này:

- Gộp kit + thư viện motion bản 1 thành `toolkit/remotion-template` (thêm roughjs, flubber), có trang thử `Gallery`.
- `tools/check_pronunciation.py`: QA nghe lại lời bằng faster-whisper, so có dấu thanh với `script.json`, báo câu lệch. Không dùng `initial_prompt` để không che lỗi.
- `npm run check` (tsc + eslint) và `tools/validate.py` cho data contract.

Ứng viên tiếp theo (không thêm công cụ ngoài):

- [ ] Script dựng khung cảnh từ `shots.json` (mỗi shot một component trống có sẵn `p.at`), để scene-motion không gõ tay phần lặp.
- [ ] `contact_sheet.sh` ghi thẳng kết quả vào `qa-report` (đường dẫn contact sheet, peak dB, độ dài).
- [ ] Sinh type TypeScript từ JSON Schema để cảnh đọc `shots.json`, `assets.json` có kiểm kiểu.

Nhánh tuỳ chọn (nhân vật nói, 3D, AI image): đánh giá theo tiêu chí, chưa chọn công cụ cụ thể.

| Hạng mục | Phương án A (trong stack hiện tại) | Phương án B (công cụ mới) | Tiêu chí bắt buộc |
| --- | --- | --- | --- |
| Character | Nhân vật 2D vẽ bằng code (roughjs/SVG, khớp xương bằng `Camera2D`-style transform) | Nhân vật 3D (model + rig) qua `@remotion/three` | Render xác định (cùng input ra cùng hình), giấy phép thương mại |
| Lip-sync | Miệng 2D đổi hình theo biên độ âm thanh và mốc từ của faster-whisper | Công cụ lip-sync chuyên dụng | Hỗ trợ tiếng Việt có dấu thanh, chạy được trên máy hiện có |
| AI image / 3D model | Ảnh AI chỉ làm tham chiếu để vẽ SVG (`art/ref/`); model 3D dựng bằng code trong `src/stage3d` | Tạo ảnh/model bằng AI rồi Art Director duyệt | Giấy phép đầu ra rõ, ghi vào `assets.json` (`source: "ai-generated"`) |
