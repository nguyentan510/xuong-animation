import React from "react";
import { AbsoluteFill } from "remotion";
import { SAFE, TIMING, type TextStyleName } from "./tokens";
import { KineticText } from "./KineticText";

export type SubtitleLine = {
  text: string;
  /** frame xuất hiện, tính từ đầu shot */
  at: number;
  style?: TextStyleName;
  emphasis?: string[];
};

/**
 * Khối chữ trên màn hình của một shot, luôn nằm trong vùng an toàn 9:16.
 * Mọi dòng biến mất cùng lúc, TIMING.textOutLead frame trước khi shot kết thúc.
 */
export const Subtitle: React.FC<{
  lines: SubtitleLine[];
  shotDuration: number;
  position?: "top" | "center" | "bottom";
  color?: string;
}> = ({ lines, shotDuration, position = "top", color }) => {
  const justify = position === "top" ? "flex-start" : position === "bottom" ? "flex-end" : "center";
  return (
    <AbsoluteFill
      style={{
        paddingTop: SAFE.top,
        paddingBottom: SAFE.bottom,
        paddingLeft: SAFE.side,
        paddingRight: SAFE.side,
        justifyContent: justify,
        alignItems: "center",
        gap: 18,
        pointerEvents: "none",
      }}
    >
      {lines.map((l, i) => (
        <KineticText
          key={i}
          text={l.text}
          from={l.at}
          exitAt={shotDuration - TIMING.textOutLead}
          variant={l.style ?? "body"}
          emphasis={l.emphasis}
          color={color}
        />
      ))}
    </AbsoluteFill>
  );
};
