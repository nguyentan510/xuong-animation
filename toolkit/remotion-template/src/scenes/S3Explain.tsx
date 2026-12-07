import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Sfx, VoTrack } from "../kit/audio";
import { Paper } from "../kit/Paper";
import { scenePlan } from "../kit/timing";
import { Bar, ChapterBadge, Chip, clamp, FactCard, PaperBg } from "../kit/ui";
import { COLORS } from "../theme";

/**
 * Mẫu cảnh giải thích: vấn đề → vì sao → ví dụ.
 * Mỗi câu một "hình chính"; chữ khoá đổi theo câu; số liệu chỉ lấy từ kịch bản có nguồn.
 */
export const S3Explain: React.FC = () => {
  const frame = useCurrentFrame();
  const p = scenePlan("S3-Explain");
  const [a, b, c] = [p.at["03a"], p.at["03b"], p.at["03c"]];
  const cardsOut = c - 8;
  const bars = interpolate(frame, [c - 6, c + 8], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <PaperBg tint="#E9F0DA" />
      <ChapterBadge n={1} label="Từ đâu ra" />
      <Chip text="NGUỒN GỐC" at={a} out={b - 6} y={420} />
      <FactCard at={a + 10} out={cardsOut} x={90} y={640} w={900} title="A: nguyên liệu 1" body={"đi thẳng từ nguồn tự nhiên"} />
      <FactCard at={b + 8} out={cardsOut} x={90} y={900} w={900} title="B: nguyên liệu 2" body={"qua thêm một bước xử lý"} accent={COLORS.accentB} rotate={1.5} />
      <Chip text={"KHÁC NGUỒN\n→ KHÁC TÍNH CHẤT"} at={c + 4} y={420} size={80} color={COLORS.alert} accent={COLORS.alert} />
      <AbsoluteFill style={{ opacity: bars }}>
        {/* Số minh hoạ: thay bằng số có nguồn trong kịch bản */}
        <Bar x={200} base={1460} h={640} value={80} at={c + 4} label="A" color={COLORS.accentA} />
        <Bar x={640} base={1460} h={640} value={60} at={c + 12} label="B" color={COLORS.accentB} />
      </AbsoluteFill>
      <Paper vignette={0.3} />
      <VoTrack p={p} />
      <Sfx cues={[["card-flip", a + 10, 0.28], ["card-flip", b + 8, 0.28], ["whoosh-in", c - 6, 0.26], ["ting", c + 30, 0.26]]} />
    </AbsoluteFill>
  );
};
