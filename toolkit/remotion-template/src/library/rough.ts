import rough from "roughjs";
import type { RoughGenerator } from "roughjs/bin/generator";
import type { Drawable, Options } from "roughjs/bin/core";
import { COLORS, STROKE } from "./tokens";

export type RoughPath = {
  d: string;
  stroke: string;
  strokeWidth: number;
  fill?: string;
};

const generator = rough.generator();

/** Tuỳ chọn mặc định: luôn có seed cố định để nét không "rung" giữa các frame */
export const roughOptions = (seed: number, opts: Options = {}): Options => ({
  seed,
  roughness: STROKE.roughness,
  bowing: STROKE.bowing,
  stroke: COLORS.ink,
  strokeWidth: STROKE.main,
  ...opts,
});

export const roughPaths = (
  draw: (g: RoughGenerator) => Drawable,
): RoughPath[] => generator.toPaths(draw(generator));
