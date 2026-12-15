// ─────────────────────────────────────────────
// 세계관 장면 아트 (좌표계 0 0 400 240, 위쪽 약 44 는 헤더에 가려짐) · 2D 카툰 스타일
//  장면은 '색 그룹' 여러 장으로 나눠 그립니다.
//  아직 색이 돌아오지 않은 그룹은 흑백 선화(외곽선만 남은 색칠공부 그림)로 그려지고,
//  책을 읽어 그룹이 열릴 때마다 그 부분에 색이 '팡' 하고 채워집니다.
//  class="glow" 를 붙인 빛 효과는 선화 상태에서는 숨겨집니다.
//  모바일 세로 화면에서는 가운데(x 약 62~338)만 보이므로 중요한 것은 가운데에 두세요.
// ─────────────────────────────────────────────

import { INK, S, SD, line, sparkle, star5 } from "./stroke";

const BOOKS = ["#FF5A5F", "#FF9F43", "#FFD43B", "#4CD38A", "#3FA9F5", "#A67CFF", "#FF8FB8", "#5FE0D0"];

/** 결정적 의사난수 */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** 책 한 줄 (둥근 모서리 책등 + 띠) */
function shelfRow(x0: number, x1: number, baseY: number, seed: number): string {
  const rnd = rng(seed);
  let out = "";
  for (let x = x0; x < x1 - 7; ) {
    const w = 8 + Math.floor(rnd() * 5);
    const h = 21 + Math.floor(rnd() * 7);
    const c = BOOKS[Math.floor(rnd() * BOOKS.length)];
    const tilt = rnd() < 0.12 && x + w + 4 < x1 ? ` transform="rotate(8 ${x + w} ${baseY})"` : "";
    out += `<g${tilt}><rect x="${x}" y="${baseY - h}" width="${w - 1}" height="${h}" rx="2" fill="${c}" ${SD}/><path d="M${x + 2} ${baseY - h + 5} H${x + w - 3}" ${line(1.6, "#fff")} opacity=".75"/></g>`;
    x += w + (rnd() < 0.15 ? 3 : 0);
  }
  return out;
}

/** 아치형 원목 책장 */
function archShelf(x: number, w: number, seed: number): string {
  const top = 24;
  const r = w / 2;
  const spring = top + r;
  const bottom = 172;
  const i = 7; // 안쪽 두께
  const rows = [104, 138, 168];
  return `
  <path d="M${x} ${bottom} V${spring} A${r} ${r} 0 0 1 ${x + w} ${spring} V${bottom} Z" fill="#C97B3F" ${S}/>
  <path d="M${x + i} ${bottom - 2} V${spring} A${r - i} ${r - i} 0 0 1 ${x + w - i} ${spring} V${bottom - 2} Z" fill="#7B4526" ${SD}/>
  <path d="M${x + 4} ${spring} A${r - 4} ${r - 4} 0 0 1 ${x + w / 2} ${top + 4}" ${line(2.5, "#E9A468")}/>
  <circle cx="${x + r}" cy="${spring - 6}" r="15" fill="#FFE9B8" ${SD}/>
  ${star5(x + r, spring - 6, 9, "#FFD43B")}
  ${rows
    .map(
      (y, k) =>
        `${shelfRow(x + i + 2, x + w - i - 1, y, seed + k * 7)}<rect x="${x + 3}" y="${y}" width="${w - 6}" height="6" rx="3" fill="#E9A468" ${SD}/>`,
    )
    .join("\n  ")}
  <rect x="${x - 4}" y="${bottom - 2}" width="${w + 8}" height="8" rx="4" fill="#A8602F" ${S}/>`;
}

/** 매달린 랜턴 */
function lantern(x: number, y: number): string {
  return `
  <circle class="glow anim-glow" cx="${x}" cy="${y + 16}" r="40" fill="#FFE66D" opacity=".28"/>
  <circle class="glow" cx="${x}" cy="${y + 16}" r="24" fill="#FFF3A8" opacity=".55"/>
  <path d="M${x} 0 V${y}" ${line(2.5)}/>
  <path d="M${x - 7} ${y + 2} Q${x} ${y - 6} ${x + 7} ${y + 2} Z" fill="#B86A34" ${SD}/>
  <path d="M${x - 11} ${y + 4} H${x + 11} Q${x + 15} ${y + 18} ${x + 9} ${y + 30} H${x - 9} Q${x - 15} ${y + 18} ${x - 11} ${y + 4} Z" fill="#FFD43B" ${S}/>
  <path d="M${x - 4} ${y + 6} V${y + 28} M${x + 4} ${y + 6} V${y + 28}" ${line(2, "#FF9F43")}/>
  <ellipse cx="${x}" cy="${y + 17}" rx="4" ry="6" fill="#FFFDF0"/>
  <path d="M${x - 9} ${y + 30} H${x + 9} L${x + 5} ${y + 36} H${x - 5} Z" fill="#B86A34" ${SD}/>`;
}

// ── 별빛 중앙 도서관 ────────────────────────────

/** 그룹 1: 벽 · 원목 바닥 · 둥근 러그 */
export const LIBRARY_ROOM = `
  <rect width="400" height="240" fill="#FFF1DE"/>
  ${Array.from({ length: 17 }, (_, k) => `<rect x="${k * 24 + 6}" y="0" width="10" height="140" fill="#FFE4C4"/>`).join("")}
  ${Array.from({ length: 16 }, (_, k) => `<circle cx="${k * 24 + 23}" cy="${k % 2 ? 40 : 90}" r="2.5" fill="#FFC9A0"/>`).join("")}
  <rect x="-4" y="138" width="408" height="34" fill="#F4B886" ${S}/>
  ${[34, 104, 296, 366].map((x) => `<rect x="${x - 22}" y="145" width="44" height="20" rx="6" fill="#F8C89C" ${SD}/>`).join("")}
  <rect x="-4" y="170" width="408" height="74" fill="#E7A266" ${S}/>
  <path d="M0 192 H400 M0 216 H400 M64 172 V192 M184 172 V192 M304 172 V192 M124 192 V216 M244 192 V216 M364 192 V216 M34 216 V240 M154 216 V240 M274 216 V240 M394 216 V240" ${line(2, "#C98146")}/>
  <ellipse cx="200" cy="214" rx="156" ry="25" fill="#FF8FAB" ${S}/>
  <ellipse cx="200" cy="214" rx="134" ry="18" fill="none" ${line(3, "#fff")} stroke-dasharray="1 9"/>
  <ellipse cx="200" cy="214" rx="108" ry="13" fill="#FFB8C9" ${SD}/>
  <ellipse cx="200" cy="214" rx="62" ry="7" fill="#FFE0E8"/>
  ${[60, 340].map((x) => `<circle cx="${x}" cy="214" r="4" fill="#FFE66D" ${SD}/>`).join("")}
`;

/** 그룹 2: 아치형 원목 책장 · 책 더미 */
export const LIBRARY_SHELVES = `
  ${archShelf(18, 104, 3)}
  ${archShelf(278, 104, 19)}
  <rect x="128" y="174" width="30" height="8" rx="3" fill="#3FA9F5" ${SD}/>
  <rect x="131" y="166" width="25" height="8" rx="3" fill="#FFD43B" ${SD}/>
  <rect x="126" y="182" width="34" height="8" rx="3" fill="#FF5A5F" ${SD}/>
  <rect x="244" y="176" width="30" height="7" rx="3" fill="#A67CFF" ${SD}/>
  <rect x="246" y="183" width="28" height="7" rx="3" fill="#4CD38A" ${SD}/>
`;

/** 그룹 3: 별이 보이는 아치 창문 · 펼쳐진 마법 책 · 화분 */
export const LIBRARY_WINDOW = `
  <path d="M152 140 V72 A48 48 0 0 1 248 72 V140 Z" fill="#C97B3F" ${S}/>
  <path d="M160 136 V74 A40 40 0 0 1 240 74 V136 Z" fill="#4555C9" ${SD}/>
  <path d="M160 108 V74 A40 40 0 0 1 240 74 V108 Q200 96 160 108 Z" fill="#5B6CE6"/>
  <path d="M230 52 A13 13 0 1 1 214 72 A10 10 0 1 0 230 52 Z" fill="#FFE66D" ${SD}/>
  ${[
    [176, 70, 4],
    [190, 96, 3],
    [214, 112, 4],
    [172, 122, 3],
    [228, 124, 3.5],
    [200, 50, 3.5],
    [186, 130, 2.5],
  ]
    .map(([x, y, r]) => sparkle(x, y, r, "#FFFFFF", false))
    .join("")}
  <path d="M200 34 V136 M160 100 H240" ${line(5)}/>
  <path d="M200 34 V136 M160 100 H240" ${line(2.5, "#C97B3F")}/>
  <rect x="144" y="136" width="112" height="10" rx="5" fill="#E9A468" ${S}/>
  <path d="M166 136 L162 120 H182 L178 136 Z" fill="#FF9F43" ${SD}/>
  <path d="M172 120 Q164 106 168 98 M172 120 Q176 104 184 102" ${line(3.5, "#2FB872")}/>
  <circle cx="168" cy="98" r="5" fill="#4CD38A" ${SD}/><circle cx="184" cy="102" r="5" fill="#4CD38A" ${SD}/>
  <path d="M222 136 L219 122 H237 L234 136 Z" fill="#3FA9F5" ${SD}/>
  <path d="M228 122 Q224 110 226 104" ${line(3.5, "#2FB872")}/>
  <circle cx="226" cy="102" r="6" fill="#FF8FB8" ${SD}/><circle cx="226" cy="102" r="2.2" fill="#FFE66D"/>

  <path d="M330 222 L340 172 H352 L362 222 Z" fill="#C97B3F" ${S}/>
  <rect x="318" y="218" width="56" height="8" rx="4" fill="#A8602F" ${SD}/>
  <path d="M318 172 L346 162 L374 172 L346 180 Z" fill="#A8602F" ${S}/>
  <path d="M346 168 Q330 156 314 162 L312 172 Q330 166 346 176 Z" fill="#FFF8EC" ${S}/>
  <path d="M346 168 Q362 156 378 162 L380 172 Q362 166 346 176 Z" fill="#FFF8EC" ${S}/>
  <path d="M320 165 Q332 162 342 168 M322 169 Q332 166 340 171 M350 168 Q360 162 372 165 M352 171 Q360 166 370 169" ${line(1.5, "#A67CFF")}/>
  <path d="M346 168 V176" ${line(2)}/>
`;

/** 그룹 4: 노란 랜턴 · 창문 빛 · 떠다니는 별빛과 마법 책의 빛 */
export const LIBRARY_LIGHTS = `
  <path class="glow" d="M160 146 L240 146 L300 240 L100 240 Z" fill="#FFF3A8" opacity=".35"/>
  ${lantern(128, 44)}
  ${lantern(272, 44)}
  <circle class="glow anim-glow" cx="346" cy="150" r="30" fill="#D7C4FF" opacity=".45"/>
  ${sparkle(334, 138, 6, "#FFE66D")}${sparkle(360, 128, 4.5, "#FF8FB8")}${sparkle(350, 112, 3.5, "#8FD6FF")}
  ${[
    [60, 60],
    [340, 58],
    [150, 160],
    [254, 162],
    [36, 120],
    [376, 118],
  ]
    .map(([x, y]) => sparkle(x, y, 6, "#FFE66D"))
    .join("")}
  <path d="M296 104 Q306 98 316 104 L316 116 Q306 110 296 116 Z" fill="#FFFFFF" ${SD}/>
  <path d="M316 104 Q326 98 336 104 L336 116 Q326 110 316 116 Z" fill="#FFFFFF" ${SD}/>
  <path d="M64 128 Q73 123 82 128 L82 138 Q73 133 64 138 Z" fill="#FFF8EC" ${SD}/>
  <path d="M82 128 Q91 123 100 128 L100 138 Q91 133 82 138 Z" fill="#FFF8EC" ${SD}/>
`;

// ── 먹물 마을 (수인족의 고향) ──────────────────────

/** 그룹 1: 하늘 · 언덕 · 길 */
export const VILLAGE_LAND = `
  <rect width="400" height="240" fill="#BFE8FF"/>
  <ellipse cx="90" cy="54" rx="30" ry="11" fill="#fff" ${SD}/><ellipse cx="300" cy="40" rx="24" ry="9" fill="#fff" ${SD}/>
  <path d="M-4 150 Q80 104 170 136 Q260 96 404 140 V244 H-4 Z" fill="#8FE3B4" ${S}/>
  <path d="M-4 186 Q120 160 220 180 Q320 196 404 172 V244 H-4 Z" fill="#4CD38A" ${S}/>
  <path d="M170 240 Q190 206 200 186 Q214 206 250 240 Z" fill="#FFE3B8" ${S}/>
  <circle cx="340" cy="64" r="18" fill="#FFD43B" ${S}/>
`;

/** 그룹 2: 기와집 */
function house(x: number, y: number, s: number, roof: string): string {
  return `
  <g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-30" y="0" width="60" height="34" rx="3" fill="#FFF8EC" ${S}/>
    <rect x="-8" y="12" width="16" height="22" rx="3" fill="#C97B3F" ${SD}/>
    <rect x="-24" y="8" width="11" height="10" rx="2" fill="#BFE8FF" ${SD}/>
    <rect x="13" y="8" width="11" height="10" rx="2" fill="#BFE8FF" ${SD}/>
    <path d="M-44 2 Q-36 -6 -30 -16 H30 Q36 -6 44 2 Z" fill="${roof}" ${S}/>
    <path d="M-30 -8 H30" ${line(2.5)}/>
  </g>`;
}
export const VILLAGE_HOUSES = `
  ${house(70, 124, 1, "#5468E0")}
  ${house(150, 112, 0.8, "#A67CFF")}
  ${house(286, 118, 1.05, "#3FA9F5")}
  ${house(354, 132, 0.8, "#5468E0")}
`;

/** 그룹 3: 나무 · 냇물 */
export const VILLAGE_NATURE = `
  <path d="M260 240 Q250 214 286 200 Q330 186 316 170 Q340 186 312 204 Q280 216 300 240 Z" fill="#5CC2FF" ${S}/>
  ${[
    [24, 150, 1],
    [118, 160, 0.8],
    [228, 140, 1.1],
    [388, 156, 0.9],
  ]
    .map(
      ([x, y, s]) =>
        `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="0" width="8" height="22" rx="3" fill="#B86A34" ${SD}/><circle cx="0" cy="-10" r="19" fill="#2FB872" ${S}/><circle cx="-7" cy="-15" r="6" fill="#8FE3B4"/></g>`,
    )
    .join("")}
`;

/** 그룹 4: 청사초롱 · 먹물 깃발 */
export const VILLAGE_LANTERNS = `
  <path d="M0 70 Q100 96 200 76 Q300 96 400 70" ${line(2.5)}/>
  ${[40, 110, 170, 236, 300, 364]
    .map((x, i) => {
      const y = 70 + 18 * Math.sin(Math.PI * ((x % 200) / 200));
      const c = i % 2 ? "#FF5A5F" : "#3FA9F5";
      return `<circle class="glow" cx="${x}" cy="${(y + 12).toFixed(1)}" r="14" fill="#FFF3A8" opacity=".6"/><rect x="${x - 7}" y="${y.toFixed(1)}" width="14" height="19" rx="4" fill="${c}" ${SD}/><rect x="${x - 7}" y="${(y + 6).toFixed(1)}" width="14" height="5" fill="#FFF3A8"/>`;
    })
    .join("")}
  <path d="M200 186 V150" ${line(3.5)}/>
  <path d="M200 150 H228 Q222 158 228 166 H200 Z" fill="#5C3A21" ${SD}/>
`;

// ── 주간 보스: 먼지 뭉치 몬스터 (좌표계 0 0 200 200) ─────────

const dustBody = (fill: string, spot: string) => `
  <path d="M70 168 L64 186 M130 166 L136 186" ${line(7)}/>
  <path d="M40 150 Q20 140 30 118 Q14 100 34 84 Q30 58 58 56 Q66 30 94 40 Q112 22 132 42 Q160 38 162 66 Q186 76 172 100 Q190 120 170 136 Q176 162 148 160 Q132 180 104 168 Q78 184 64 164 Q44 170 40 150 Z" fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="64" cy="80" r="8" fill="${spot}"/><circle cx="148" cy="120" r="10" fill="${spot}"/><circle cx="120" cy="58" r="6" fill="${spot}"/>`;

export const DUST_MONSTER = `
  ${dustBody("#8E8A9E", "#6B6780")}
  <path d="M66 92 L90 102 M134 92 L110 102" ${line(5)}/>
  <circle cx="82" cy="112" r="10" fill="#FFFFFF" ${S}/><circle cx="84" cy="114" r="4.5" fill="${INK}"/>
  <circle cx="118" cy="112" r="10" fill="#FFFFFF" ${S}/><circle cx="116" cy="114" r="4.5" fill="${INK}"/>
  <path d="M80 140 Q100 128 120 140" ${line(4)}/>
  <path d="M30 60 l6 6 M170 50 l-6 8 M180 150 l-8 -2" ${line(4, "#6B6780")}/>
`;

export const DUST_MONSTER_PURIFIED = `
  ${dustBody("#E2D4FF", "#FFFFFF")}
  <path d="M73 113 Q82 101 91 113 M109 113 Q118 101 127 113" ${line(4.5)}/>
  <ellipse cx="68" cy="128" rx="9" ry="5.5" fill="#FF8FAB"/><ellipse cx="132" cy="128" rx="9" ry="5.5" fill="#FF8FAB"/>
  <path d="M88 132 Q100 148 112 132 Z" fill="#FF5A6E" ${SD}/>
  ${[
    [30, 50],
    [176, 44],
    [184, 150],
    [20, 150],
  ]
    .map(([x, y]) => sparkle(x, y, 9, "#FFE66D"))
    .join("")}
`;

// ── 마을 보스 (좌표계 0 0 200 200) ─────────────────

const ANGRY_FACE = `
  <path d="M66 92 L90 102 M134 92 L110 102" ${line(5)}/>
  <circle cx="82" cy="112" r="10" fill="#FFFFFF" ${S}/><circle cx="84" cy="114" r="4.5" fill="${INK}"/>
  <circle cx="118" cy="112" r="10" fill="#FFFFFF" ${S}/><circle cx="116" cy="114" r="4.5" fill="${INK}"/>
  <path d="M80 140 Q100 128 120 140" ${line(4)}/>`;

const HAPPY_FACE = `
  <path d="M73 113 Q82 101 91 113 M109 113 Q118 101 127 113" ${line(4.5)}/>
  <ellipse cx="68" cy="128" rx="9" ry="5.5" fill="#FF8FAB"/><ellipse cx="132" cy="128" rx="9" ry="5.5" fill="#FF8FAB"/>
  <path d="M88 132 Q100 148 112 132 Z" fill="#FF5A6E" ${SD}/>`;

const SPARKLES = [
  [30, 50],
  [176, 44],
  [184, 150],
  [20, 150],
]
  .map(([x, y]) => sparkle(x, y, 9, "#FFE66D"))
  .join("");

const tinyCrown = (fill: string) => `
  <path d="M76 44 L82 18 L94 34 L100 12 L106 34 L118 18 L124 44 Z" fill="${fill}" ${S}/>
  <circle cx="100" cy="30" r="4" fill="#FF5A5F" ${SD}/>`;

/** 별빛 중앙 도서관 보스: 먼지 대왕 */
export const DUST_KING = `${dustBody("#7D7890", "#605B74")}${tinyCrown("#B7B2C8")}${ANGRY_FACE}
  <path d="M30 60 l6 6 M170 50 l-6 8 M180 150 l-8 -2" ${line(4, "#605B74")}/>`;
export const DUST_KING_PURIFIED = `${dustBody("#E2D4FF", "#FFFFFF")}${tinyCrown("#FFD43B")}${HAPPY_FACE}${SPARKLES}`;

const inkDrips = (fill: string) => `
  <path d="M52 160 Q50 178 56 182 Q62 178 60 162 Z M150 158 Q148 176 154 180 Q160 176 158 160 Z" fill="${fill}" ${SD}/>
  <path d="M84 40 L76 18 L96 36 Z M116 40 L124 18 L104 36 Z" fill="${fill}" ${S}/>`;

/** 먹물 마을 보스: 먹물 얼룩 도깨비 */
export const INK_GOBLIN = `${inkDrips("#5C6396")}${dustBody("#5C6396", "#454B7C")}${ANGRY_FACE}
  <circle cx="40" cy="70" r="6" fill="#454B7C"/><circle cx="170" cy="120" r="5" fill="#454B7C"/>`;
export const INK_GOBLIN_PURIFIED = `${inkDrips("#4CD38A")}${dustBody("#B8F2D8", "#FFFFFF")}${HAPPY_FACE}${SPARKLES}`;

const raindrops = `
  <path d="M60 186 Q56 194 60 198 Q64 194 60 186 Z M100 190 Q96 198 100 202 Q104 198 100 190 Z M140 186 Q136 194 140 198 Q144 194 140 186 Z" fill="#8FD6FF" ${SD}/>`;
const rainbow = `
  <path d="M34 70 Q100 -6 166 70" ${line(8, "#FF8FAB")}/>
  <path d="M44 72 Q100 8 156 72" ${line(8, "#FFE66D")}/>
  <path d="M54 74 Q100 22 146 74" ${line(8, "#8FD6FF")}/>`;

/** 구름 천문대 보스: 먹구름 몬스터 */
export const STORM_CLOUD = `${raindrops}${dustBody("#8B93B8", "#6E7699")}${ANGRY_FACE}
  <path d="M170 40 L160 62 L172 62 L162 84" ${line(4, "#FFD43B")}/>`;
export const STORM_CLOUD_PURIFIED = `${rainbow}${dustBody("#DDF3FF", "#FFFFFF")}${HAPPY_FACE}${SPARKLES}`;

// ── 구름 천문대 (좌표계 0 0 400 240) ───────────────

/** 그룹 1: 밤하늘 */
export const OBSERVATORY_SKY = `
  <defs>
    <linearGradient id="obs-sky-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A4FD6"/><stop offset=".7" stop-color="#A68CF0"/><stop offset="1" stop-color="#FFC9E0"/></linearGradient>
  </defs>
  <rect width="400" height="240" fill="url(#obs-sky-grad)"/>
  <path d="M-4 168 Q60 140 120 160 Q170 138 230 156 Q300 132 404 158 V244 H-4 Z" fill="#C3B3F5" ${SD}/>`;

/** 그룹 2: 구름 바닥 */
export const OBSERVATORY_CLOUDS = `
  <path d="M-10 214 Q10 184 44 196 Q60 170 96 184 Q120 166 150 186 Q176 170 204 188 Q236 168 262 188 Q292 170 318 190 Q348 174 372 194 Q400 184 412 210 V250 H-10 Z" fill="#FFFFFF" ${S}/>
  <path d="M30 206 Q60 196 90 204 M250 204 Q290 194 330 206" ${line(2.5, "#D7E6FF")}/>
  <g class="anim-float">
    <path d="M70 120 Q76 106 92 112 Q100 100 114 110 Q128 108 126 122 Z" fill="#FFFFFF" ${SD}/>
  </g>
  <path d="M286 110 Q292 98 306 104 Q314 94 326 104 Q338 104 336 116 Z" fill="#FFFFFF" ${SD}/>`;

/** 그룹 3: 천문대 돔과 망원경 */
export const OBSERVATORY_DOME = `
  <rect x="150" y="128" width="100" height="62" rx="6" fill="#FFE3B8" ${S}/>
  <path d="M150 132 A50 50 0 0 1 250 132 Z" fill="#8FD6FF" ${S}/>
  <path d="M192 84 L208 84 L206 130 L194 130 Z" fill="#3B4BA8" ${SD}/>
  <g transform="rotate(-28 200 106)">
    <rect x="196" y="58" width="16" height="50" rx="4" fill="#FF9F43" ${S}/>
    <rect x="193" y="54" width="22" height="9" rx="4" fill="#FFD43B" ${SD}/>
  </g>
  <path d="M162 116 Q200 96 238 116" ${line(2.5, "#D9F2FF")}/>
  <rect x="186" y="156" width="28" height="34" rx="12" fill="#B9733F" ${S}/>
  <circle cx="208" cy="174" r="2.5" fill="${INK}"/>
  <circle cx="166" cy="152" r="9" fill="#FFF3A8" ${SD}/><circle cx="234" cy="152" r="9" fill="#FFF3A8" ${SD}/>
  <rect x="144" y="186" width="112" height="8" rx="4" fill="#C89464" ${S}/>`;

/** 그룹 4: 별 · 달 · 별자리 */
export const OBSERVATORY_STARS = `
  <circle class="glow anim-glow" cx="300" cy="66" r="36" fill="#FFF3A8" opacity=".3"/>
  <path d="M300 44 A22 22 0 1 0 318 80 A18 18 0 1 1 300 44 Z" fill="#FFE66D" ${S}/>
  <path d="M90 60 L130 50 L160 70 L120 88" ${line(1.8, "#FFFFFF")} stroke-dasharray="3 5" opacity=".85"/>
  ${[
    [90, 60],
    [130, 50],
    [160, 70],
    [120, 88],
  ]
    .map(([x, y]) => star5(x, y, 6, "#FFFFFF"))
    .join("")}
  ${[
    [60, 96, 5],
    [244, 56, 4],
    [350, 120, 5],
    [200, 46, 3.5],
  ]
    .map(([x, y, r], i) => `<g class="${i % 2 ? "anim-twinkle" : ""}">${sparkle(x, y, r * 1.6, "#FFE66D")}</g>`)
    .join("")}`;
