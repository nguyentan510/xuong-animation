# Domain packs

Gói lĩnh vực bổ sung kiến thức riêng của một ngành cho các vai. Gói **gợi ý, không ép**: nó cho agent biết ngành này có gì đặc biệt (nguồn tin cậy, rủi ro pháp lý và đạo đức, từ vựng hình ảnh, lỗi hay gặp), còn lựa chọn sáng tạo vẫn theo brief và Codex.

Brief chọn gói bằng `"domain": "<slug>"`. Không có gói phù hợp thì để `null`; framework vẫn chạy đủ.

## Gói hiện có

| Slug | Lĩnh vực | Trạng thái |
| --- | --- | --- |
| `food` | Ẩm thực, nguyên liệu, nấu nướng | Bản đầu, rút từ phim bơ |
| `personal-finance` | Tài chính cá nhân | Bản đầu, chưa có phim thật |
| `infrastructure-geography` | Hạ tầng, công trình, địa lý | Bản đầu, rút từ phân tích phim tham khảo |
| `trade-law-food` | Thương mại, luật nhãn, thuế, kiểm tra thực phẩm | Bản đầu, tạo cho phim cá tra (chờ duyệt G1) |
| `culture-heritage` | Văn hoá đời sống, lịch sử thói quen, nơi chốn | Bản đầu, tạo cho phim cà phê Sài Gòn (chờ duyệt G1) |

## Khuôn một gói (`domains/<slug>/README.md`)

1. **Scope:** gói áp dụng cho chủ đề nào, không áp dụng cho chủ đề nào.
2. **Trusted sources:** loại nguồn đáng tin, cách ghi nguồn, độ "tươi" của số liệu.
3. **Guardrails:** ràng buộc pháp lý, đạo đức, cảnh báo bắt buộc; điều không được nói.
4. **Audience notes:** người xem của ngành thường biết gì, sợ gì, hiểu nhầm gì.
5. **Visual vocabulary:** chất liệu hình đặc trưng, ẩn dụ hay dùng; ghi rõ là gợi ý để mở rộng, không phải danh sách đóng.
6. **Layer notes:** lưu ý riêng của ngành cho từng lớp Codex (chỉ những lớp có điểm đặc biệt).
7. **Pitfalls:** lỗi hay gặp, rút từ phim thật.
8. **Lessons:** bài học từ các phim đã làm trong ngành, cập nhật sau mỗi phim.

Thêm ngành mới: copy khuôn, điền, ghi vào bảng trên. Sau phim đầu tiên của ngành, cập nhật mục 7–8.
