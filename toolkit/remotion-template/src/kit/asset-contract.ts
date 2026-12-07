import type { LightSetup } from "../stage";

/**
 * Asset Contract (core/10_capability-and-cues.md): tham số chung của mọi asset diễn được.
 * Asset là component nhận AssetProps (cộng thêm kiểu state riêng), không phải hình vẽ cứng.
 * Khai báo các state hỗ trợ trong assets.json (`states`) để cue sheet gọi đúng.
 */
export type AssetProps<S extends string = string> = {
  /** Trạng thái riêng của asset (ly: "empty" | "pouring" | "stirred"; nhân vật: pose) */
  state: S;
  /** Tiến độ hành động hiện tại, 0–1 */
  progress: number;
  /** Ánh sáng của cảnh; cùng asset đổi tông khi sang chương khác */
  light?: LightSetup;
  /** Mức chi tiết 1–3: xa thì 1, cận cảnh 3 */
  detail?: 1 | 2 | 3;
  /** Ngẫu nhiên xác định (nét roughjs, vị trí bụi) */
  seed?: number;
  /** Thời đại hoặc giờ trong ngày, nếu asset đổi theo */
  era?: string;
  time?: number;
};

/** Giá trị mặc định cho tham số tuỳ chọn */
export const assetDefaults = { detail: 2, seed: 1, progress: 0 } as const;

/** Lấy tiến độ 0–1 của một cue: frame hiện tại so với mốc bắt đầu và độ dài hành động */
export const cueProgress = (frame: number, startFrame: number, durationInFrames: number) =>
  Math.min(1, Math.max(0, (frame - startFrame) / Math.max(1, durationInFrames)));
