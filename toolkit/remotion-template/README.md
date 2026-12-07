# XUONG ANIMATION · Remotion template

Template Remotion dùng chung cho mọi phim của XUONG ANIMATION: video dọc 9:16, lời dẫn từng câu, hình bám lời, nhạc/SFX tự sinh, thư viện motion vẽ tay. Danh mục công nghệ và lý do chọn: `../tech-stack.md`.

## Cài một lần

```bash
npm install
python3 -m venv .venv-tts && .venv-tts/bin/pip install vieneu faster-whisper soundfile scipy
python3 tools/gen_sfx.py          # sinh 51 SFX vào public/audio/sfx
```

## Lệnh theo vai

| Vai | Lệnh |
| --- | --- |
| voice | `.venv-tts/bin/python tools/gen_voice.py [lineId…]` → `public/audio/vo/*.wav` + `src/content/vo.json` (chưa có giọng: `python3 tools/placeholder_vo.py`) |
| voice, qa | `.venv-tts/bin/python tools/check_pronunciation.py [lineId…]` → câu đọc lệch so với `script.json` |
| scene-motion | `npx remotion studio` · `python3 tools/timeline.py` · `npm run check` |
| sound-post | (phụ đề karaoke) `.venv-tts/bin/python tools/word_timings.py` → `src/content/words.json` (lời tạm: `--even`) · `python3 tools/gen_music.py` · `npx remotion render src/index.ts Film out/final.mp4` (3D thêm `--gl=swangle`) · `bash tools/check_loudness.sh out/final.mp4 [-14]` (LUFS + đỉnh) |
| qa | `npm run check` · `bash tools/contact_sheet.sh` · `python3 ../../tools/validate.py <thư mục phim>` |

## Cấu trúc

| Thư mục | Nội dung |
| --- | --- |
| `src/content/` | `script.json`, `scenes.json`, `vo.json` (+ `shots.json`, `assets.json` của phim) |
| `src/kit/` | `timing.ts` (`scenePlan`), `ui.tsx`, `audio.tsx`, `Block.tsx`, `Paper.tsx`, `captions.tsx` (`KaraokeCaptions`, `HookTitle`), `anchors.tsx` (`SourceLine`, `PhotoCard`) |
| `src/library/` | Thư viện motion: `Camera2D`, `Parallax`, `DrawPath`, `MorphShape`, `RoughShape`, `StackedBar`, `VerticalScale`, `KineticText`, `Subtitle`, `SceneTransition`, `PaperTexture`; token ở `tokens.ts` (màu lấy từ `theme.ts`) |
| `src/stage/` | Dựng cảnh nhiều lớp: `Stage`, `Layer`, ánh sáng (`LightSetup`, `EXAMPLE_LIGHTS` là ví dụ, `KeyGlow`, `LightRays`, `Grade`, `FilmGrain`), chất liệu (`MaterialDefs`, `ContactShadow`), hiệu ứng (`Steam`, `DustMotes`, `Bokeh`) |
| `src/stage3d/` | Vật anh hùng 3D trên nền SVG bake (tuỳ chọn, `codex/06_surface.md` · Patterns): `BakedCard`, `StudioEnv`, `OrbitRig`, `GlassShell`, `Condensation`, `LayeredLiquid`, `IceCubes`. Ví dụ: Studio → Dev → ExampleHero3D. Render thêm `--gl=swangle`, khoảng 2 giây/khung |
| `src/character/` | Nhân vật (tuỳ chọn, chỉ khi brief yêu cầu): `Character` (rig 2D, IK tay, pose key, biểu cảm, palette), `Mascot` (linh vật khối đổi phụ kiện) |
| `src/examples/CafeScene.tsx` | Ví dụ minh hoạ cách dùng toolkit (Studio → Dev → ExampleCafe); không phải mẫu bắt buộc |
| `src/examples/Hero3DExample.tsx` | Ví dụ ly 3D trên 5 lớp góc phố SVG bake (`public/stage3d-example/`); không phải mẫu bắt buộc |
| `src/examples/PatternsDemo.tsx` | Ví dụ các pattern rút từ phim tham khảo: phụ đề karaoke, dòng nguồn, ảnh thật, linh vật đổi vai (Studio → Dev → ExamplePatterns) |
| `src/scenes/` | Cảnh mẫu S1–S4, thay bằng cảnh của phim |
| `src/dev/Gallery.tsx` | Trang thử thư viện (Studio → Dev → Gallery; `npm run still:gallery`) |
| `tools/` | Python và shell: giọng, nhạc, SFX, timeline, soát khung, âm lượng, phát âm, `bake_backdrop.py` (làm mờ lớp bake theo độ sâu cho cảnh 3D) |

## Quy tắc

- Mọi chuyển động là hàm của frame; `random(seed)` hoặc `rand()`, không CSS animation, không `Math.random()`.
- Cảnh đặt hình theo `scenePlan(id).at[lineId]`, không ghi frame tuyệt đối cho lời.
- Màu, font, cỡ chữ chỉ khai báo trong `src/theme.ts`.
- Remotion miễn phí cho cá nhân và công ty tối đa 3 người; lớn hơn cần giấy phép công ty (remotion.dev/docs/license).
