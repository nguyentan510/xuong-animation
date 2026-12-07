import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Character, type PoseKey } from "../character";
import { Chip } from "../kit/ui";
import { Bokeh, ContactShadow, DustMotes, EXAMPLE_LIGHTS, FilmGrain, Grade, KeyGlow, Layer, LightRays, MaterialDefs, Stage, Steam, Svg, useFlicker } from "../stage";

const LIGHT = EXAMPLE_LIGHTS.warmCafe;

/**
 * VÍ DỤ minh hoạ cách dùng toolkit (Stage, ánh sáng, chất liệu, hiệu ứng, nhân vật).
 * Không phải mẫu bắt buộc: bối cảnh, ánh sáng, nhân vật của mỗi phim do agent tự thiết kế theo intent.
 * Xem examples/cafe-scene/README.md và codex/.
 */
const POSES: PoseKey[] = [
  { at: 0, handR: [110, 255], handL: [-110, 270], look: [0.4, 0.5], mouth: "neutral" },
  { at: 30, look: [0, 0], mouth: "smile", brow: 2 },
  { at: 72, handR: [52, -20], headTilt: -3, look: [0, 0.3], mouth: "sip", cupTilt: -12, brow: 0 },
  { at: 82, eyes: "closed" },
  { at: 100, eyes: "closed" },
  { at: 122, handR: [72, 120], cupTilt: 0, mouth: "smile", eyes: "happy", headTilt: 3, brow: 5 },
  { at: 150 },
];
const CH = { x: 540, y: 930, scale: 1.3 };

export const CafeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const lamp = useFlicker(1);
  const steamO = interpolate(frame, [0, 34, 50], [0.55, 0.55, 0], { extrapolateRight: "clamp" });
  return (
    <Stage camera={[{ at: 0, x: 0, y: 0, zoom: 1 }, { at: 150, x: -30, y: -24, zoom: 1.07 }]} focus={1} dof={8}>
      {/* L0 Backdrop: tường, cửa sổ nắng */}
      <Layer depth={0.15} name="backdrop">
        <Svg>
          <MaterialDefs />
          <defs>
            <linearGradient id="wall" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#5A3A26" />
              <stop offset="1" stopColor="#2A1A10" />
            </linearGradient>
            <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#FFF6DE" />
              <stop offset="0.6" stopColor="#FFE2A8" />
              <stop offset="1" stopColor="#F2B86A" />
            </linearGradient>
          </defs>
          <rect width="1080" height="1920" fill="url(#wall)" />
          <rect x="560" y="0" width="520" height="1300" fill="url(#mat-brick)" opacity="0.55" />
          <rect width="1080" height="1920" fill="#000" filter="url(#fx-surface-noise)" opacity="0.6" />
          {/* cửa sổ */}
          <rect x="40" y="250" width="440" height="820" fill="url(#sky)" />
          <g filter="url(#fx-glow)" opacity="0.8">
            <circle cx="150" cy="880" r="120" fill="#7FA35A" />
            <circle cx="330" cy="950" r="150" fill="#5E8A45" />
            <circle cx="420" cy="760" r="90" fill="#8DB866" />
          </g>
          <g fill="#2B1A0F">
            <rect x="28" y="238" width="464" height="22" />
            <rect x="28" y="1060" width="464" height="30" />
            <rect x="28" y="238" width="22" height="850" />
            <rect x="470" y="238" width="22" height="850" />
            <rect x="250" y="250" width="14" height="820" />
            <rect x="40" y="640" width="440" height="14" />
          </g>
          {/* nắng hắt lên tường */}
          <path d="M492 300 L1080 620 L1080 1150 L492 1060 Z" fill="#FFD9A0" opacity="0.10" />
        </Svg>
      </Layer>

      {/* L1 Background: kệ, đèn treo, bokeh, khách ở xa */}
      <Layer depth={0.45} name="background">
        <Svg>
          <MaterialDefs />
          {/* kệ */}
          <rect x="640" y="600" width="400" height="18" fill="#3B2414" />
          <rect x="640" y="618" width="400" height="8" fill="#1E1209" />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <rect x={660 + i * 76} y={520 - (i % 2) * 18} width="52" height={80 + (i % 2) * 18} rx="10" fill={i % 2 ? "#6B4A33" : "#8A6B4E"} opacity="0.9" />
              <rect x={668 + i * 76} y={540 - (i % 2) * 18} width="10" height="50" rx="5" fill="#FFF1D6" opacity="0.25" />
            </g>
          ))}
          {/* đèn treo */}
          {[
            { x: 360, y: 430 },
            { x: 840, y: 360 },
          ].map((l, i) => (
            <g key={i}>
              <line x1={l.x} y1={0} x2={l.x} y2={l.y - 40} stroke="#140C06" strokeWidth="4" />
              <circle cx={l.x} cy={l.y + 30} r="120" fill="#FFB95C" opacity={0.35 * lamp} filter="url(#fx-glow)" />
              <path d={`M${l.x - 70} ${l.y + 20} Q${l.x} ${l.y - 60} ${l.x + 70} ${l.y + 20} Z`} fill="url(#mat-brass)" />
              <ellipse cx={l.x} cy={l.y + 22} rx="70" ry="12" fill="#FFE8B0" opacity={0.95 * lamp} />
            </g>
          ))}
          <Bokeh
            spots={[
              { x: 700, y: 820, r: 26 },
              { x: 980, y: 760, r: 34, color: "#FFB45A" },
              { x: 610, y: 980, r: 18 },
              { x: 1010, y: 1040, r: 22, color: "#FFDDA0" },
              { x: 120, y: 1180, r: 30, color: "#FFE9BC" },
            ]}
          />
          {/* khách ở xa (bóng dáng) */}
          <g fill="#1C110A" opacity="0.75">
            <circle cx="930" cy="900" r="46" />
            <path d="M860 1010 C870 950 990 950 1000 1010 L1010 1180 L850 1180 Z" />
          </g>
          <rect x="0" y="1150" width="1080" height="770" fill="#1A0F08" />
        </Svg>
      </Layer>

      {/* L2/L3 Subject: người, bàn, ly */}
      <Layer depth={1} name="subject">
        <Svg>
          <MaterialDefs />
          <Character {...CH} poses={POSES} blinks={[18, 130]} part="body" />
          {/* mặt bàn phối cảnh */}
          <path d="M-60 1235 L1140 1235 L1220 1700 L-140 1700 Z" fill="url(#mat-wood-table)" />
          <path d="M-60 1235 L1140 1235 L1220 1700 L-140 1700 Z" fill="#000" filter="url(#fx-wood-grain)" opacity="0.9" />
          <path d="M-60 1235 L700 1235 L380 1700 L-140 1700 Z" fill="#FFD9A0" opacity="0.14" />
          <rect x="-140" y="1700" width="1360" height="60" fill="#3A2110" />
          <rect x="-140" y="1760" width="1360" height="200" fill="#120A05" />
          <line x1="-60" y1="1236" x2="1140" y2="1236" stroke="#E2A770" strokeWidth="3" opacity="0.6" />
          {/* bình hoa nhỏ */}
          <ContactShadow cx={215} cy={1395} rx={46} ry={10} />
          <path d="M180 1300 C176 1350 190 1392 215 1396 C240 1392 254 1350 250 1300 Z" fill="url(#mat-glass)" stroke="#FFF" strokeOpacity="0.35" strokeWidth="2" />
          <path d="M215 1300 C210 1240 196 1200 186 1170 M215 1300 C222 1230 238 1196 250 1176" stroke="#4E7A3A" strokeWidth="5" fill="none" />
          <circle cx="186" cy="1166" r="16" fill="#F2E3C2" />
          <circle cx="250" cy="1172" r="13" fill="#F6C7A8" />
          {/* bóng tiếp xúc dưới ly lúc đặt trên bàn */}
          <g opacity={interpolate(frame, [34, 52], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            <ContactShadow cx={CH.x + (110 - 62) * CH.scale} cy={1362} rx={70} ry={14} />
          </g>
          <Character {...CH} poses={POSES} part="arms" />
          <g opacity={steamO}>
            <Steam x={CH.x + (110 - 62) * CH.scale} y={CH.y + (255 + 10 - 70) * CH.scale} />
          </g>
        </Svg>
      </Layer>

      {/* L4 Foreground: lá cây sát ống kính */}
      <Layer depth={1.5} name="foreground" blur={14}>
        <Svg>
          <g fill="#1F3A1C">
            <path d="M-80 1500 C60 1380 230 1420 300 1560 C200 1600 60 1640 -80 1620 Z" />
            <path d="M-60 1700 C80 1560 260 1600 340 1760 C220 1820 40 1840 -60 1820 Z" fill="#2C4E26" />
            <path d="M1160 120 C1000 140 900 260 920 380 C1030 360 1120 280 1160 220 Z" fill="#2C4E26" />
          </g>
        </Svg>
      </Layer>

      {/* L5 Atmosphere: tia nắng, bụi */}
      <LightRays from={{ x: 120, y: 260 }} angle={50} spread={30} opacity={0.3} />
      <Layer depth={0.6} name="dust">
        <Svg>
          <DustMotes area={{ x: 200, y: 300, w: 700, h: 1100 }} />
        </Svg>
      </Layer>

      {/* L6 Light & grade */}
      <KeyGlow light={LIGHT} intensity={0.35} />
      <Grade light={LIGHT} />
      <FilmGrain />

      {/* UI: chữ khoá không bị blur/grade */}
      <AbsoluteFill>
        <Chip text="Một ly cà phê" at={12} y={360} />
      </AbsoluteFill>
    </Stage>
  );
};
