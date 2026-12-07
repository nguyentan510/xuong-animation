# 04. Roadmap

Hạng mục chi phí nằm ngoài phạm vi.

| Bước | Mục tiêu | Tiêu chí qua | Trạng thái |
| --- | --- | --- | --- |
| 1. Restructure | Tách 4 tầng Core / Codex / Domain packs / Toolkit; bỏ quy ước cứng, chuyển sang intent + why + rubric | `validate.py` chạy trên template; không còn tham chiếu chuẩn hình cứng | Xong |
| 2. Layer Codex | 12 trang lớp, mỗi trang có ví dụ ≥ 3 lĩnh vực | Agent đọc Codex tự giải thích được lựa chọn của mình | Xong (bản 1) |
| 3. Domain packs | Gói Ẩm thực, gói Tài chính cá nhân | Có nguồn tin cậy, giới hạn, từ vựng hình, bẫy hay gặp | Xong (bản 1) |
| 4. Agent skill | Đóng gói Core + Codex thành skill cho agent | Skill được lưu và gọi được | Đang làm |
| 4b. Reference gaps | Đưa gap từ phân tích phim tham khảo (hầm đường bộ) vào Core, Codex, schema, toolkit; thêm gói Hạ tầng & địa lý | Pattern có khi hợp/không hợp; validate và toolkit chạy được | Xong (06/12/2026) |
| 5. Two-domain trial | 2 phim ngắn ở 2 lĩnh vực, chỉ dựa vào Codex + domain pack | Hai phim khác nhau rõ về hướng hình; rubric trung bình ≥ 2/3; điểm người xem ≥ 8/10 | Chưa |
| 6. Optional branches | Nhân vật nói (lip-sync), 3D, AI image | Thắng rõ trên một cảnh thử | Chưa |
| 8. Studio foundation (GĐ0) | Kho năng lực R1–R11, Asset Contract, cue sheet, G0/G2.5, studio_check, scorecard, golden frame | `studio_check.py` chạy một lệnh; thẻ + demo 100%; `validate.py` kiểm tools/cues | Xong phần công cụ (07/12/2026); còn đóng phim cà phê |
| 7. Orchestration | Showrunner tự giao việc, Art + Voice tự chạy song song | Schema không phải sửa giữa phim qua 2–3 phim | Chưa |

## Metrics mỗi phim (ghi vào `status.json.metrics`)

| Metric | Cách đo |
| --- | --- |
| `gate_attempts` | Số lần trình mỗi gate tới khi `approved` |
| `rubric_avg` | Điểm rubric trung bình (0–3) theo lớp và toàn phim |
| `qa_issues_by_owner` | Số issue QA theo vai, theo severity |
| `issues_found_by_user` | Lỗi `user` phát hiện mà QA bỏ sót |
| `out_of_gate_changes` | Yêu cầu sửa của `user` ngoài các gate |
| `viewer_score` | Điểm 1–10 + lý do, từ 3–5 người xem đúng đối tượng |
| `duration_s` | Độ dài phim so với brief |

## Bước 5: chạy thử 2 lĩnh vực

- [ ] Phim 1: Ẩm thực (`domain: "food"`)
- [ ] Phim 2: Tài chính cá nhân (`domain: "personal-finance"`)
- [ ] So hai phim: hướng hình có khác nhau vì intent và lĩnh vực, hay giống nhau vì toolkit?
- [ ] Ghi bài học vào Codex và domain pack
