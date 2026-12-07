/**
 * Thiết kế chung của phim. Đổi chủ đề = đổi file này (màu, cỡ chữ), không sửa từng cảnh.
 * Khung dọc 9:16 cho Reels / TikTok / Shorts.
 */
export const VIDEO = { width: 1080, height: 1920, fps: 30 } as const;

/** Vùng an toàn: tránh tên kênh, nút bấm, chú thích của nền tảng */
export const SAFE = { top: 250, bottom: 400, side: 80 } as const;

export const COLORS = {
  paper: "#F6EEDC",
  paperTint: "#F4E6C8",
  ink: "#3B2A1E",
  inkDeep: "#2A1A0E",
  inkSoft: "#6A5646",
  accentA: "#D9A93A", // bên A (vd. sản phẩm 1)
  accentB: "#5E9C4A", // bên B (vd. sản phẩm 2)
  accentBDark: "#2F5D2A",
  alert: "#C8442F", // cảnh báo, gạch bỏ, số quan trọng
  water: "#8FB8D6",
  card: "#FFFCF2",
} as const;

/** Thang chữ: chữ khoá ≥ 84, tiêu đề thẻ 50, chữ phụ ≥ 36 (đọc được trên điện thoại) */
export const TYPE = { key: 96, keySmall: 84, cardTitle: 50, body: 36, note: 30 } as const;

/** Nhịp: khoảng nghỉ mặc định giữa hai câu lời dẫn (frame) */
export const GAP = 14;
