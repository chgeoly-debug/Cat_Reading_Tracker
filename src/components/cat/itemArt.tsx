import type { ReactNode } from "react";

// ─────────────────────────────────────────────
// 아이템 SVG 아트
//  - 배경: viewBox 0 0 400 240 좌표계
//  - 모자/얼굴/의상/소품: 고양이와 같은 0 0 200 200 좌표계
//    (머리 중심 100,88 · 눈 78/122,88 · 몸통 중심 100,152 · 오른발 120,188)
//  - preview: 옷장 카드에서 아이템만 크게 보여줄 viewBox
// ─────────────────────────────────────────────

export interface ItemArt {
  preview: string;
  art: ReactNode;
}

/** 5각 별 points 문자열 */
function star(cx: number, cy: number, r: number, inner = 0.45) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

function heart(cx: number, cy: number, s = 1) {
  return `M ${cx} ${cy + 12 * s} C ${cx - 22 * s} ${cy - 2 * s}, ${cx - 12 * s} ${cy - 17 * s}, ${cx} ${cy - 6 * s} C ${cx + 12 * s} ${cy - 17 * s}, ${cx + 22 * s} ${cy - 2 * s}, ${cx} ${cy + 12 * s} Z`;
}

/** 결정적인 의사난수 (렌더마다 같은 별/책 배치) */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const BOOK_COLORS = ["#E53E3E", "#DD6B20", "#D69E2E", "#38A169", "#3182CE", "#805AD5", "#D53F8C", "#319795"];

function bookRow(x0: number, x1: number, baseY: number, seed: number) {
  const rnd = seeded(seed);
  const books: ReactNode[] = [];
  let x = x0;
  let i = 0;
  while (x < x1 - 6) {
    const w = 6 + Math.floor(rnd() * 6);
    const h = 22 + Math.floor(rnd() * 12);
    books.push(<rect key={i} x={x} y={baseY - h} width={w - 1} height={h} rx={1} fill={BOOK_COLORS[Math.floor(rnd() * BOOK_COLORS.length)]} />);
    x += w;
    i++;
  }
  return books;
}

// ── 배경 ─────────────────────────────────────

const BgRoom = (
  <g>
    <rect width="400" height="240" fill="#FFEBD6" />
    {Array.from({ length: 8 }).map((_, r) =>
      Array.from({ length: 14 }).map((_, c) => (
        <circle key={`${r}-${c}`} cx={15 + c * 30 + (r % 2) * 15} cy={12 + r * 22} r="2.2" fill="#F9CFA6" />
      )),
    )}
    {/* 창문 */}
    <rect x="28" y="36" width="84" height="74" rx="6" fill="#BEE3F8" stroke="#A0673A" strokeWidth="5" />
    <path d="M70 38 V108 M30 73 H110" stroke="#A0673A" strokeWidth="4" />
    <ellipse cx="52" cy="58" rx="12" ry="6" fill="#fff" />
    <ellipse cx="90" cy="88" rx="10" ry="5" fill="#fff" opacity=".8" />
    <path d="M22 32 Q40 80 30 118 L22 118 Z M118 32 Q100 80 110 118 L118 118 Z" fill="#F687B3" opacity=".85" />
    {/* 책장 */}
    <rect x="292" y="58" width="84" height="128" rx="4" fill="#C98B54" stroke="#8B5A2B" strokeWidth="3" />
    <path d="M294 100 H374 M294 142 H374" stroke="#8B5A2B" strokeWidth="3" />
    {bookRow(298, 372, 99, 3)}
    {bookRow(298, 372, 141, 7)}
    <rect x="300" y="158" width="24" height="24" rx="4" fill="#68D391" />
    <circle cx="352" cy="168" r="10" fill="#FBD38D" />
    {/* 바닥 & 러그 */}
    <rect y="182" width="400" height="58" fill="#E8B98A" />
    <path d="M0 200 H400 M0 220 H400" stroke="#D9A574" strokeWidth="2" />
    <ellipse cx="200" cy="212" rx="120" ry="20" fill="#FBB6CE" opacity=".75" />
    <ellipse cx="200" cy="212" rx="95" ry="14" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="6 5" opacity=".8" />
  </g>
);

const BgForest = (
  <g>
    <defs>
      <linearGradient id="sky-forest" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9EDCFF" />
        <stop offset="1" stopColor="#E9F8FF" />
      </linearGradient>
    </defs>
    <rect width="400" height="240" fill="url(#sky-forest)" />
    <circle cx="340" cy="42" r="24" fill="#FFE066" />
    <circle cx="340" cy="42" r="34" fill="#FFE066" opacity=".3" />
    <ellipse cx="90" cy="40" rx="28" ry="10" fill="#fff" />
    <ellipse cx="110" cy="34" rx="18" ry="10" fill="#fff" />
    <ellipse cx="80" cy="190" rx="200" ry="70" fill="#9AE6B4" />
    <ellipse cx="340" cy="200" rx="180" ry="70" fill="#68D391" />
    {[
      [40, 150, 1],
      [80, 165, 0.8],
      [330, 150, 1.1],
      [372, 168, 0.8],
    ].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        <rect x="-5" y="0" width="10" height="26" fill="#8B5A2B" />
        <path d="M0 -60 L-28 -14 H28 Z M0 -40 L-32 6 H32 Z" fill={i % 2 ? "#2F855A" : "#38A169"} />
      </g>
    ))}
    <rect y="196" width="400" height="44" fill="#68D391" />
    {/* 피크닉 담요 */}
    <path d="M110 204 L290 204 L320 236 L80 236 Z" fill="#FC8181" />
    <path d="M140 204 L125 236 M170 204 L165 236 M200 204 V236 M230 204 L235 236 M260 204 L275 236 M95 220 H305" stroke="#fff" strokeWidth="3" opacity=".7" />
    {[30, 60, 350, 380].map((x, i) => (
      <g key={x}>
        <circle cx={x} cy={214 + (i % 2) * 10} r="4" fill={i % 2 ? "#F687B3" : "#FAF089"} />
        <circle cx={x} cy={214 + (i % 2) * 10} r="1.6" fill="#DD6B20" />
      </g>
    ))}
  </g>
);

const BgLibrary = (
  <g>
    <defs>
      <radialGradient id="lib-light" cx=".5" cy=".35" r=".6">
        <stop offset="0" stopColor="#FFF3C4" stopOpacity=".9" />
        <stop offset="1" stopColor="#FFF3C4" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="240" fill="#6B4226" />
    {[48, 98, 148].map((y, r) => (
      <g key={y}>
        {bookRow(6, 394, y, 11 + r * 5)}
        <rect x="0" y={y} width="400" height="7" fill="#4A2C17" />
      </g>
    ))}
    <rect width="400" height="240" fill="url(#lib-light)" />
    {/* 아치 창 */}
    <path d="M170 150 V60 Q200 20 230 60 V150 Z" fill="#2C5282" stroke="#4A2C17" strokeWidth="6" />
    <circle cx="214" cy="62" r="7" fill="#FEFCBF" />
    <circle cx="186" cy="90" r="1.5" fill="#fff" />
    <circle cx="206" cy="110" r="1.5" fill="#fff" />
    <rect y="186" width="400" height="54" fill="#9B2C2C" />
    <path d="M0 192 H400" stroke="#F6E05E" strokeWidth="3" opacity=".6" />
  </g>
);

const BgSpace = (() => {
  const rnd = seeded(42);
  return (
    <g>
      <defs>
        <radialGradient id="space-g" cx=".5" cy=".4" r=".8">
          <stop offset="0" stopColor="#3B3F99" />
          <stop offset="1" stopColor="#0B0D2B" />
        </radialGradient>
      </defs>
      <rect width="400" height="240" fill="url(#space-g)" />
      {Array.from({ length: 70 }).map((_, i) => (
        <circle key={i} cx={rnd() * 400} cy={rnd() * 190} r={0.6 + rnd() * 1.6} fill="#fff" opacity={0.4 + rnd() * 0.6} className={i % 7 === 0 ? "anim-twinkle" : undefined} />
      ))}
      {/* 행성 */}
      <circle cx="330" cy="62" r="28" fill="#F6AD55" />
      <path d="M306 54 Q330 46 354 56" stroke="#DD6B20" strokeWidth="4" fill="none" opacity=".7" />
      <ellipse cx="330" cy="64" rx="48" ry="11" fill="none" stroke="#FBD38D" strokeWidth="4" transform="rotate(-15 330 64)" />
      {/* 초승달 */}
      <circle cx="60" cy="50" r="20" fill="#FEFCBF" />
      <circle cx="70" cy="44" r="18" fill="#22255F" />
      <polygon points={star(130, 30, 7)} fill="#FAF089" className="anim-twinkle" />
      <polygon points={star(270, 120, 5)} fill="#FAF089" className="anim-twinkle" />
      {/* 달 표면 */}
      <ellipse cx="200" cy="250" rx="260" ry="62" fill="#A0AEC0" />
      <ellipse cx="90" cy="212" rx="18" ry="5" fill="#718096" />
      <ellipse cx="320" cy="222" rx="24" ry="6" fill="#718096" />
      <ellipse cx="250" cy="200" rx="10" ry="3" fill="#718096" />
    </g>
  );
})();

const BgCastle = (
  <g>
    <defs>
      <linearGradient id="sky-castle" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FBB6CE" />
        <stop offset=".6" stopColor="#FEEBC8" />
      </linearGradient>
    </defs>
    <rect width="400" height="240" fill="url(#sky-castle)" />
    <circle cx="70" cy="120" r="30" fill="#FBD38D" opacity=".9" />
    <ellipse cx="300" cy="200" rx="200" ry="70" fill="#9AE6B4" />
    <ellipse cx="60" cy="210" rx="160" ry="50" fill="#68D391" />
    {/* 성 */}
    <g transform="translate(250 60)">
      <rect x="20" y="50" width="100" height="80" fill="#CBD5E0" stroke="#718096" strokeWidth="3" />
      {[20, 40, 60, 80, 100].map((x) => (
        <rect key={x} x={x} y="42" width="12" height="10" fill="#CBD5E0" stroke="#718096" strokeWidth="2" />
      ))}
      <rect x="0" y="30" width="30" height="100" fill="#E2E8F0" stroke="#718096" strokeWidth="3" />
      <rect x="110" y="30" width="30" height="100" fill="#E2E8F0" stroke="#718096" strokeWidth="3" />
      <path d="M-4 32 L15 -6 L34 32 Z M106 32 L125 -6 L144 32 Z" fill="#E53E3E" stroke="#9B2C2C" strokeWidth="2" />
      <path d="M15 -6 V-24 L30 -18 L15 -12 M125 -6 V-24 L140 -18 L125 -12" stroke="#4A5568" strokeWidth="2" fill="#F6E05E" />
      <path d="M55 130 V100 Q70 84 85 100 V130 Z" fill="#8B5A2B" />
      <rect x="10" y="60" width="10" height="16" rx="5" fill="#4A5568" />
      <rect x="120" y="60" width="10" height="16" rx="5" fill="#4A5568" />
    </g>
    <path d="M320 190 Q300 215 270 240" stroke="#F6E05E" strokeWidth="14" fill="none" opacity=".7" />
    <ellipse cx="150" cy="40" rx="26" ry="8" fill="#fff" opacity=".8" />
  </g>
);

// ── 모자 ─────────────────────────────────────

const HatGrad = (
  <g>
    <path d="M70 40 V56 Q100 68 130 56 V40 Z" fill="#2D3748" stroke="#1A202C" strokeWidth="2" />
    <polygon points="100,20 154,36 100,52 46,36" fill="#2D3748" stroke="#1A202C" strokeWidth="2.5" strokeLinejoin="round" />
    <circle cx="100" cy="36" r="3" fill="#F6C343" />
    <path d="M100 36 L144 42 L146 62" stroke="#F6C343" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M141 62 L146 74 L151 62 Z" fill="#F6C343" />
  </g>
);

const HatAstronaut = (
  <g>
    <ellipse cx="100" cy="146" rx="42" ry="9" fill="#CBD5E0" stroke="#718096" strokeWidth="2.5" />
    <circle cx="100" cy="86" r="64" fill="#BEE3F8" fillOpacity=".22" stroke="#E2E8F0" strokeWidth="6" />
    <circle cx="100" cy="86" r="64" fill="none" stroke="#A0AEC0" strokeWidth="1.5" />
    <path d="M56 60 Q66 36 92 30" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" opacity=".85" />
    <circle cx="48" cy="84" r="5" fill="#F56565" />
    <circle cx="152" cy="84" r="5" fill="#48BB78" />
  </g>
);

const HatFlower = (
  <g>
    <path d="M54 64 Q100 28 146 64" stroke="#48BB78" strokeWidth="4" fill="none" strokeLinecap="round" />
    {[
      [60, 58, "#FBB6CE"],
      [75, 47, "#FEFCBF"],
      [92, 41, "#D6BCFA"],
      [108, 41, "#FBB6CE"],
      [125, 47, "#FEFCBF"],
      [140, 58, "#D6BCFA"],
    ].map(([x, y, c], i) => (
      <g key={i}>
        {[0, 72, 144, 216, 288].map((deg) => (
          <circle
            key={deg}
            cx={(x as number) + 5 * Math.cos((deg * Math.PI) / 180)}
            cy={(y as number) + 5 * Math.sin((deg * Math.PI) / 180)}
            r="4.5"
            fill={c as string}
            stroke="#ED64A6"
            strokeWidth=".8"
          />
        ))}
        <circle cx={x as number} cy={y as number} r="3" fill="#F6AD55" />
      </g>
    ))}
    <ellipse cx="84" cy="46" rx="5" ry="2.5" fill="#68D391" transform="rotate(-30 84 46)" />
    <ellipse cx="116" cy="46" rx="5" ry="2.5" fill="#68D391" transform="rotate(30 116 46)" />
  </g>
);

const HatCrown = (
  <g>
    <path d="M64 52 L68 16 L84 34 L100 8 L116 34 L132 16 L136 52 Z" fill="#F6C343" stroke="#B7791F" strokeWidth="3" strokeLinejoin="round" />
    <rect x="63" y="44" width="74" height="11" rx="3" fill="#ECC94B" stroke="#B7791F" strokeWidth="2" />
    <circle cx="82" cy="49.5" r="4" fill="#E53E3E" />
    <circle cx="100" cy="49.5" r="4.5" fill="#3182CE" />
    <circle cx="118" cy="49.5" r="4" fill="#38A169" />
    <circle cx="68" cy="16" r="3.5" fill="#F56565" />
    <circle cx="100" cy="8" r="4" fill="#F56565" />
    <circle cx="132" cy="16" r="3.5" fill="#F56565" />
  </g>
);

const HatBeret = (
  <g transform="rotate(-10 96 44)">
    <rect x="92" y="22" width="7" height="10" rx="3" fill="#9B2C2C" />
    <ellipse cx="96" cy="44" rx="48" ry="16" fill="#E53E3E" stroke="#9B2C2C" strokeWidth="3" />
    <path d="M60 40 Q96 30 132 40" stroke="#FC8181" strokeWidth="3" fill="none" strokeLinecap="round" />
  </g>
);

const HatParty = (
  <g transform="rotate(8 100 50)">
    <path d="M100 0 L76 52 Q100 60 124 52 Z" fill="#9F7AEA" stroke="#553C9A" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M90 22 L110 22 M84 36 L116 36" stroke="#F6E05E" strokeWidth="4" strokeLinecap="round" />
    <circle cx="100" cy="46" r="3.5" fill="#F687B3" />
    <circle cx="100" cy="-2" r="7" fill="#F6E05E" stroke="#D69E2E" strokeWidth="1.5" />
  </g>
);

// ── 얼굴 ─────────────────────────────────────

const FaceRoundGlasses = (
  <g>
    <path d="M65 86 L46 82 M135 86 L154 82" stroke="#4A3728" strokeWidth="3" strokeLinecap="round" />
    <circle cx="78" cy="88" r="14" fill="#E6F6FF" fillOpacity=".35" stroke="#4A3728" strokeWidth="3.5" />
    <circle cx="122" cy="88" r="14" fill="#E6F6FF" fillOpacity=".35" stroke="#4A3728" strokeWidth="3.5" />
    <path d="M92 87 Q100 80 108 87" stroke="#4A3728" strokeWidth="3" fill="none" />
  </g>
);

const FaceGoggles = (
  <g>
    <rect x="44" y="82" width="112" height="11" rx="5" fill="#4A5568" />
    <circle cx="78" cy="88" r="16" fill="#9EE6FF" fillOpacity=".55" stroke="#F6C343" strokeWidth="5" />
    <circle cx="122" cy="88" r="16" fill="#9EE6FF" fillOpacity=".55" stroke="#F6C343" strokeWidth="5" />
    <rect x="93" y="84" width="14" height="7" rx="3" fill="#F6C343" />
    <path d="M70 80 Q74 76 80 77 M114 80 Q118 76 124 77" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
  </g>
);

const FaceHeartGlasses = (
  <g>
    <path d="M62 86 L46 82 M138 86 L154 82" stroke="#B8235A" strokeWidth="3" strokeLinecap="round" />
    <path d={heart(78, 88, 1.05)} fill="#FF4D8D" fillOpacity=".9" stroke="#B8235A" strokeWidth="2.5" />
    <path d={heart(122, 88, 1.05)} fill="#FF4D8D" fillOpacity=".9" stroke="#B8235A" strokeWidth="2.5" />
    <path d="M92 84 Q100 79 108 84" stroke="#B8235A" strokeWidth="3" fill="none" />
    <path d="M70 82 L74 80 M114 82 L118 80" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
  </g>
);

// ── 의상 ─────────────────────────────────────

const OutfitScarf = (
  <g>
    <path d="M118 136 L134 134 L138 178 L120 180 Z" fill="#E53E3E" stroke="#9B2C2C" strokeWidth="2" />
    <path d="M121 150 L135 148 M122 164 L137 162" stroke="#fff" strokeWidth="3" />
    <path d="M121 180 V186 M126 180 V187 M131 179 V186 M136 179 V185" stroke="#9B2C2C" strokeWidth="2" strokeLinecap="round" />
    <path d="M56 122 Q100 146 144 122 L146 136 Q100 160 54 136 Z" fill="#E53E3E" stroke="#9B2C2C" strokeWidth="2" />
    <path d="M60 131 Q100 152 140 131" stroke="#fff" strokeWidth="3" fill="none" strokeDasharray="5 5" />
  </g>
);

const OutfitWizard = (
  <g>
    <path d="M72 122 Q40 160 50 194 L86 194 Q78 160 90 128 Z" fill="#6B46C1" stroke="#44337A" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M128 122 Q160 160 150 194 L114 194 Q122 160 110 128 Z" fill="#6B46C1" stroke="#44337A" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M74 126 Q100 140 126 126" stroke="#6B46C1" strokeWidth="7" fill="none" strokeLinecap="round" />
    <circle cx="100" cy="134" r="5.5" fill="#F6E05E" stroke="#B7791F" strokeWidth="1.5" />
    <polygon points={star(62, 170, 6)} fill="#F6E05E" />
    <polygon points={star(140, 164, 5)} fill="#F6E05E" />
    <polygon points={star(74, 148, 3.5)} fill="#FEFCBF" />
    <polygon points={star(130, 184, 3.5)} fill="#FEFCBF" />
  </g>
);

const SAEKDONG = ["#E53E3E", "#F6E05E", "#38A169", "#3182CE", "#ED64A6"];
const OutfitHanbok = (
  <g>
    <path d="M56 130 Q100 118 144 130 L148 170 Q100 182 52 170 Z" fill="#FFF5D6" stroke="#C05621" strokeWidth="2.5" strokeLinejoin="round" />
    <g transform="rotate(22 60 150)">
      {SAEKDONG.map((c, i) => (
        <rect key={i} x="46" y={132 + i * 8} width="20" height="8" fill={c} />
      ))}
    </g>
    <g transform="rotate(-22 140 150)">
      {SAEKDONG.map((c, i) => (
        <rect key={i} x="134" y={132 + i * 8} width="20" height="8" fill={c} />
      ))}
    </g>
    <path d="M84 128 L100 152 L116 128" stroke="#fff" strokeWidth="6" fill="none" strokeLinejoin="round" />
    <path d="M84 128 L100 152 L116 128" stroke="#C05621" strokeWidth="1.5" fill="none" />
    {/* 옷고름 */}
    <path d="M106 154 Q96 144 100 156 Q96 166 106 154 Z" fill="#E53E3E" />
    <path d="M106 154 L100 180 M106 154 L114 178" stroke="#E53E3E" strokeWidth="5" strokeLinecap="round" />
  </g>
);

const OutfitBowtie = (
  <g>
    <path d="M100 140 L78 128 L78 152 Z" fill="#E53E3E" stroke="#9B2C2C" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M100 140 L122 128 L122 152 Z" fill="#E53E3E" stroke="#9B2C2C" strokeWidth="2.5" strokeLinejoin="round" />
    <circle cx="86" cy="136" r="2" fill="#fff" />
    <circle cx="84" cy="146" r="2" fill="#fff" />
    <circle cx="114" cy="136" r="2" fill="#fff" />
    <circle cx="116" cy="146" r="2" fill="#fff" />
    <rect x="94" y="134" width="12" height="12" rx="4" fill="#C53030" stroke="#9B2C2C" strokeWidth="2" />
  </g>
);

// ── 소품 ─────────────────────────────────────

const PropMagnifier = (
  <g>
    <path d="M150 188 L163 160" stroke="#8B5A2B" strokeWidth="8" strokeLinecap="round" />
    <circle cx="172" cy="140" r="21" fill="#C6F6FF" fillOpacity=".6" stroke="#4A5568" strokeWidth="5" />
    <path d="M160 132 Q164 124 172 123" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
  </g>
);

const PropWand = (
  <g>
    <path d="M140 188 L166 124" stroke="#2D3748" strokeWidth="5" strokeLinecap="round" />
    <path d="M161 136 L166 124" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    <polygon points={star(170, 112, 15)} fill="#F6E05E" stroke="#D69E2E" strokeWidth="2" strokeLinejoin="round" />
    <g className="anim-twinkle">
      <polygon points={star(188, 92, 5, 0.3)} fill="#FBB6CE" />
      <polygon points={star(150, 96, 4, 0.3)} fill="#90CDF4" />
      <polygon points={star(192, 124, 3.5, 0.3)} fill="#FAF089" />
    </g>
  </g>
);

const PropScroll = (
  <g transform="rotate(-12 160 158)">
    <rect x="140" y="130" width="40" height="56" fill="#FFF3D6" stroke="#B7791F" strokeWidth="2" />
    <path d="M150 142 V176 M160 142 V170 M170 142 V176" stroke="#4A3728" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 4" />
    <rect x="134" y="124" width="52" height="9" rx="4.5" fill="#8B5A2B" />
    <rect x="134" y="183" width="52" height="9" rx="4.5" fill="#8B5A2B" />
    <path d="M176 186 L182 200" stroke="#E53E3E" strokeWidth="3" strokeLinecap="round" />
  </g>
);

const PropPalette = (
  <g>
    <path
      d="M140 152 C138 126 186 118 192 146 C196 166 180 170 172 164 C164 158 158 170 162 178 C166 190 142 186 140 152 Z"
      fill="#F6E0B5"
      stroke="#975A16"
      strokeWidth="2.5"
    />
    <circle cx="152" cy="142" r="5" fill="#E53E3E" />
    <circle cx="166" cy="134" r="5" fill="#F6E05E" />
    <circle cx="180" cy="140" r="5" fill="#38A169" />
    <circle cx="184" cy="154" r="4.5" fill="#3182CE" />
    <circle cx="150" cy="160" r="5" fill="#9F7AEA" />
    <path d="M136 190 L184 114" stroke="#8B5A2B" strokeWidth="4" strokeLinecap="round" />
    <ellipse cx="187" cy="109" rx="4" ry="7" fill="#ED64A6" transform="rotate(32 187 109)" />
  </g>
);

const PropBalloon = (
  <g>
    <path d="M124 186 Q152 140 160 78" stroke="#A0AEC0" strokeWidth="2" fill="none" />
    <g className="anim-balloon">
      <path d="M156 78 L164 78 L160 72 Z" fill="#C53030" />
      <ellipse cx="160" cy="48" rx="22" ry="27" fill="#FC8181" stroke="#C53030" strokeWidth="2.5" />
      <ellipse cx="152" cy="38" rx="5" ry="9" fill="#fff" opacity=".6" transform="rotate(20 152 38)" />
    </g>
  </g>
);

export const ITEM_ART: Record<string, ItemArt> = {
  "bg-room": { preview: "0 0 400 240", art: BgRoom },
  "bg-forest": { preview: "0 0 400 240", art: BgForest },
  "bg-library": { preview: "0 0 400 240", art: BgLibrary },
  "bg-space": { preview: "0 0 400 240", art: BgSpace },
  "bg-castle": { preview: "0 0 400 240", art: BgCastle },

  "hat-grad": { preview: "40 10 120 70", art: HatGrad },
  "hat-astronaut": { preview: "30 16 140 140", art: HatAstronaut },
  "hat-flower": { preview: "45 20 110 60", art: HatFlower },
  "hat-crown": { preview: "55 0 90 62", art: HatCrown },
  "hat-beret": { preview: "40 14 112 56", art: HatBeret },
  "hat-party": { preview: "62 -14 80 76", art: HatParty },

  "face-round-glasses": { preview: "40 66 120 44", art: FaceRoundGlasses },
  "face-goggles": { preview: "40 66 120 44", art: FaceGoggles },
  "face-heart-glasses": { preview: "40 66 120 44", art: FaceHeartGlasses },

  "outfit-scarf": { preview: "46 114 108 80", art: OutfitScarf },
  "outfit-wizard": { preview: "36 114 128 84", art: OutfitWizard },
  "outfit-hanbok": { preview: "36 112 128 76", art: OutfitHanbok },
  "outfit-bowtie": { preview: "70 118 60 44", art: OutfitBowtie },

  "prop-magnifier": { preview: "130 110 70 86", art: PropMagnifier },
  "prop-wand": { preview: "126 80 80 112", art: PropWand },
  "prop-scroll": { preview: "120 110 80 96", art: PropScroll },
  "prop-palette": { preview: "126 100 76 96", art: PropPalette },
  "prop-balloon": { preview: "118 16 70 176", art: PropBalloon },
};
