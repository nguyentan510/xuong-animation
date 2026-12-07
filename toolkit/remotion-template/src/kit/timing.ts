import CANH from "../content/scenes.json";
import VO from "../content/vo.json";
import { GAP } from "../theme";

/**
 * TRÁI TIM CỦA KHUNG: hình bám lời.
 * Mỗi câu lời dẫn là một file wav; vo.json ghi số frame của từng câu (tools/gen_voice.py tự cập nhật).
 * plan() xếp các câu nối tiếp, có khoảng nghỉ, và trả về frame bắt đầu/kết thúc từng câu.
 * Cảnh chỉ dùng p.at["03b"], p.end["03b"]... để đặt hình, nên sửa câu hay đổi giọng thì hình tự dời theo.
 */
export type Plan = { at: Record<string, number>; end: Record<string, number>; last: number };
const voFrames = VO as Record<string, number>;

export const plan = (keys: string[], start: number, gaps: number[] = []): Plan => {
  const at: Record<string, number> = {};
  const end: Record<string, number> = {};
  let t = start;
  keys.forEach((k, i) => {
    const len = voFrames[k];
    if (len === undefined) throw new Error(`Thiếu số frame cho câu "${k}" trong vo.json. Chạy tools/gen_voice.py`);
    at[k] = t;
    end[k] = t + len;
    t = end[k] + (gaps[i] ?? GAP);
  });
  return { at, end, last: t - (gaps[keys.length - 1] ?? GAP) };
};

export type SceneDef = {
  id: string;
  lines: string[];
  start: number;
  gaps?: number[];
  tail: number;
  transition?: { type: "slide" | "wipe" | "pushCut" | "fade"; dir?: string; dur: number };
  music?: string;
};

export const SCENES = CANH.scenes as SceneDef[];

export const scenePlan = (id: string): Plan => {
  const s = SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`Không có cảnh "${id}" trong scenes.json`);
  return plan(s.lines, s.start, s.gaps ?? []);
};

export const sceneDur = (s: SceneDef) => plan(s.lines, s.start, s.gaps ?? []).last + s.tail;

/** Mốc bắt đầu từng cảnh trên dòng thời gian tổng (đã trừ phần chồng của chuyển cảnh) */
export const TIMELINE = (() => {
  const starts: number[] = [];
  let t = 0;
  SCENES.forEach((s, i) => {
    if (i > 0) t -= s.transition?.dur ?? 0;
    starts.push(t);
    t += sceneDur(s);
  });
  return { starts, total: t };
})();
