// ─────────────────────────────────────────────
// 세계관 장면 아트 (좌표계 0 0 400 240, 위쪽 약 44 는 헤더에 가려짐)
//  장면은 '색 그룹' 여러 장으로 나눠 그립니다.
//  그룹이 열리지 않은 부분은 도트 렌더러가 흑백 도트 선화로 바꿔 그리고,
//  책을 읽어 그룹이 열릴 때마다 그 부분에 색과 빛이 돌아옵니다.
// ─────────────────────────────────────────────

const BOOKS = ["#E05A4F", "#F28C38", "#F9D56E", "#5FAE84", "#4FA3D1", "#9C7BD0", "#F7A1C4", "#8FD3B0"];

/** 결정적 의사난수 */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** 책 한 줄 */
function shelfRow(x0: number, x1: number, baseY: number, seed: number): string {
  const rnd = rng(seed);
  let out = "";
  for (let x = x0; x < x1 - 6; ) {
    const w = 7 + Math.floor(rnd() * 6);
    const h = 20 + Math.floor(rnd() * 12);
    out += `<rect x="${x}" y="${baseY - h}" width="${w - 1}" height="${h}" fill="${BOOKS[Math.floor(rnd() * BOOKS.length)]}" stroke="#3B2A20" stroke-width="1.5"/>`;
    x += w;
  }
  return out;
}

function bookcase(x: number, w: number, seed: number): string {
  const rows = [86, 124, 162];
  return `
    <rect x="${x}" y="44" width="${w}" height="138" fill="#8B5A2B" stroke="#3B2A20" stroke-width="3"/>
    <rect x="${x + 4}" y="50" width="${w - 8}" height="128" fill="#5C3A21"/>
    ${rows.map((y, i) => `${shelfRow(x + 6, x + w - 5, y, seed + i * 7)}<rect x="${x + 2}" y="${y}" width="${w - 4}" height="6" fill="#A8744A" stroke="#3B2A20" stroke-width="1.5"/>`).join("\n    ")}
    <path d="M${x - 2} 44 H${x + w + 2} V36 H${x - 2} Z" fill="#A8744A" stroke="#3B2A20" stroke-width="3"/>`;
}

const sparkle = (x: number, y: number, r: number, fill: string) =>
  `<path d="M${x} ${y - r} L${x + r / 3} ${y - r / 3} L${x + r} ${y} L${x + r / 3} ${y + r / 3} L${x} ${y + r} L${x - r / 3} ${y + r / 3} L${x - r} ${y} L${x - r / 3} ${y - r / 3} Z" fill="${fill}" stroke="#3B2A20" stroke-width="1"/>`;

// ── 별빛 중앙 도서관 ────────────────────────────

/** 그룹 1: 방 · 바닥 · 러그 */
export const LIBRARY_ROOM = `
  <rect width="400" height="240" fill="#F4D3A8"/>
  <path d="M0 36 H400" stroke="#C9935E" stroke-width="6"/>
  <rect y="146" width="400" height="38" fill="#C9935E" stroke="#3B2A20" stroke-width="2"/>
  ${[20, 70, 120, 280, 330, 380].map((x) => `<rect x="${x - 16}" y="152" width="32" height="26" fill="none" stroke="#8B5A2B" stroke-width="2"/>`).join("")}
  <rect y="182" width="400" height="58" fill="#A8744A" stroke="#3B2A20" stroke-width="2"/>
  <path d="M0 200 H400 M0 220 H400 M60 182 V200 M180 182 V200 M300 182 V200 M120 200 V220 M240 200 V220 M360 200 V220 M30 220 V240 M150 220 V240 M270 220 V240" stroke="#7A4A2A" stroke-width="2"/>
  <ellipse cx="200" cy="214" rx="132" ry="21" fill="#B83A3A" stroke="#3B2A20" stroke-width="3"/>
  <ellipse cx="200" cy="214" rx="114" ry="14" fill="none" stroke="#F9C574" stroke-width="3"/>
  <ellipse cx="200" cy="214" rx="60" ry="6" fill="#E05A4F"/>
`;

/** 그룹 2: 책장 · 책 더미 */
export const LIBRARY_SHELVES = `
  ${bookcase(4, 100, 3)}
  ${bookcase(296, 100, 19)}
  <rect x="110" y="170" width="26" height="7" fill="#4FA3D1" stroke="#3B2A20" stroke-width="1.5"/>
  <rect x="112" y="163" width="22" height="7" fill="#F9D56E" stroke="#3B2A20" stroke-width="1.5"/>
  <rect x="108" y="177" width="30" height="7" fill="#E05A4F" stroke="#3B2A20" stroke-width="1.5"/>
  <rect x="266" y="172" width="28" height="6" fill="#9C7BD0" stroke="#3B2A20" stroke-width="1.5"/>
  <rect x="268" y="178" width="26" height="6" fill="#5FAE84" stroke="#3B2A20" stroke-width="1.5"/>
`;

/** 그룹 3: 별이 보이는 아치 창문 · 화분 */
export const LIBRARY_WINDOW = `
  <path d="M146 146 V84 Q200 26 254 84 V146 Z" fill="#28335C" stroke="#3B2A20" stroke-width="4"/>
  <path d="M152 140 V86 Q200 36 248 86 V140 Z" fill="#3D4F8A"/>
  <path d="M232 62 A13 13 0 1 1 220 82 A10 10 0 1 0 232 62 Z" fill="#FFF1B3"/>
  ${[
    [170, 74],
    [186, 98],
    [214, 112],
    [166, 120],
    [236, 124],
    [200, 66],
    [182, 132],
  ]
    .map(([x, y]) => sparkle(x, y, 4, "#FFF4E0"))
    .join("")}
  <path d="M200 44 V146 M150 104 H250" stroke="#8B5A2B" stroke-width="4"/>
  <rect x="140" y="144" width="120" height="8" fill="#A8744A" stroke="#3B2A20" stroke-width="2"/>
  <path d="M122 182 L118 160 H142 L138 182 Z" fill="#D9682B" stroke="#3B2A20" stroke-width="2.5"/>
  <path d="M130 160 Q116 140 122 126 M130 160 Q132 138 142 130 M130 160 Q124 148 112 146" stroke="#3E7A4E" stroke-width="4" fill="none"/>
  <circle cx="122" cy="126" r="5" fill="#5FAE84"/><circle cx="142" cy="130" r="5" fill="#5FAE84"/><circle cx="112" cy="146" r="5" fill="#5FAE84"/>
  <path d="M262 182 L258 162 H284 L280 182 Z" fill="#4FA3D1" stroke="#3B2A20" stroke-width="2.5"/>
  <path d="M271 162 Q262 146 266 136 M271 162 Q276 144 284 140" stroke="#3E7A4E" stroke-width="4" fill="none"/>
  <circle cx="266" cy="134" r="6" fill="#F7A1C4" stroke="#3B2A20" stroke-width="1.5"/><circle cx="266" cy="134" r="2" fill="#F9D56E"/>
  <circle cx="285" cy="138" r="6" fill="#FFF1B3" stroke="#3B2A20" stroke-width="1.5"/><circle cx="285" cy="138" r="2" fill="#F28C38"/>
`;

/** 그룹 4: 등불 · 빛 · 떠다니는 별빛 */
export const LIBRARY_LIGHTS = `
  ${[124, 276]
    .map(
      (x) => `
  <circle cx="${x}" cy="74" r="34" fill="#F9D56E" opacity=".3"/>
  <circle cx="${x}" cy="74" r="22" fill="#F9D56E" opacity=".45"/>
  <path d="M${x} 82 V94 M${x - 8} 94 H${x + 8}" stroke="#5C3A21" stroke-width="3"/>
  <path d="M${x - 9} 62 H${x + 9} L${x + 6} 80 H${x - 6} Z" fill="#F9D56E" stroke="#3B2A20" stroke-width="2"/>
  <rect x="${x - 3}" y="66" width="6" height="9" fill="#FFFFFF"/>`,
    )
    .join("")}
  <path d="M152 146 L248 146 L300 240 L100 240 Z" fill="#F9D56E" opacity=".28"/>
  ${[
    [60, 60],
    [340, 64],
    [176, 168],
    [228, 176],
    [30, 120],
    [372, 128],
  ]
    .map(([x, y]) => sparkle(x, y, 6, "#F9D56E"))
    .join("")}
  <path d="M300 112 Q312 106 324 112 L324 124 Q312 118 300 124 Z" fill="#FFFFFF" stroke="#3B2A20" stroke-width="1.5"/>
  <path d="M324 112 Q336 106 348 112 L348 124 Q336 118 324 124 Z" fill="#FFFFFF" stroke="#3B2A20" stroke-width="1.5"/>
  <path d="M52 132 Q62 127 72 132 L72 142 Q62 137 52 142 Z" fill="#FFF4E0" stroke="#3B2A20" stroke-width="1.5"/>
  <path d="M72 132 Q82 127 92 132 L92 142 Q82 137 72 142 Z" fill="#FFF4E0" stroke="#3B2A20" stroke-width="1.5"/>
`;

// ── 먹물 마을 (수인족의 고향) ──────────────────────

/** 그룹 1: 하늘 · 언덕 · 길 */
export const VILLAGE_LAND = `
  <rect width="400" height="240" fill="#C6E6FB"/>
  <path d="M0 150 Q80 104 170 136 Q260 96 400 140 V240 H0 Z" fill="#8FD3B0" stroke="#3B2A20" stroke-width="3"/>
  <path d="M0 186 Q120 160 220 180 Q320 196 400 172 V240 H0 Z" fill="#5FAE84" stroke="#3B2A20" stroke-width="3"/>
  <path d="M170 240 Q190 206 200 186 Q214 206 250 240 Z" fill="#F4D3A8" stroke="#3B2A20" stroke-width="2.5"/>
  <circle cx="340" cy="64" r="18" fill="#F9D56E" stroke="#3B2A20" stroke-width="2"/>
`;

/** 그룹 2: 기와집 */
function house(x: number, y: number, s: number, roof: string): string {
  return `
  <g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-30" y="0" width="60" height="34" fill="#FFF4E0" stroke="#3B2A20" stroke-width="3"/>
    <rect x="-8" y="12" width="16" height="22" fill="#8B5A2B" stroke="#3B2A20" stroke-width="2"/>
    <rect x="-24" y="8" width="11" height="10" fill="#C6E6FB" stroke="#3B2A20" stroke-width="2"/>
    <rect x="13" y="8" width="11" height="10" fill="#C6E6FB" stroke="#3B2A20" stroke-width="2"/>
    <path d="M-44 2 Q-36 -6 -30 -16 H30 Q36 -6 44 2 Z" fill="${roof}" stroke="#3B2A20" stroke-width="3"/>
    <path d="M-30 -8 H30" stroke="#1E1A1C" stroke-width="2"/>
  </g>`;
}
export const VILLAGE_HOUSES = `
  ${house(70, 124, 1, "#3D4F8A")}
  ${house(150, 112, 0.8, "#6B4C9A")}
  ${house(286, 118, 1.05, "#2F6F8F")}
  ${house(354, 132, 0.8, "#3D4F8A")}
`;

/** 그룹 3: 나무 · 냇물 */
export const VILLAGE_NATURE = `
  <path d="M260 240 Q250 214 286 200 Q330 186 316 170 Q340 186 312 204 Q280 216 300 240 Z" fill="#4FA3D1" stroke="#3B2A20" stroke-width="2.5"/>
  ${[
    [24, 150, 1],
    [118, 160, 0.8],
    [228, 140, 1.1],
    [388, 156, 0.9],
  ]
    .map(
      ([x, y, s]) =>
        `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="0" width="8" height="22" fill="#7A4A2A" stroke="#3B2A20" stroke-width="2"/><circle cx="0" cy="-10" r="18" fill="#3E7A4E" stroke="#3B2A20" stroke-width="3"/><circle cx="-6" cy="-14" r="6" fill="#5FAE84"/></g>`,
    )
    .join("")}
`;

/** 그룹 4: 청사초롱 · 먹물 깃발 */
export const VILLAGE_LANTERNS = `
  <path d="M0 70 Q100 96 200 76 Q300 96 400 70" stroke="#5C3A21" stroke-width="2.5" fill="none"/>
  ${[40, 110, 170, 236, 300, 364]
    .map((x, i) => {
      const y = 70 + 18 * Math.sin(Math.PI * ((x % 200) / 200));
      const c = i % 2 ? "#E05A4F" : "#4FA3D1";
      return `<circle cx="${x}" cy="${(y + 12).toFixed(1)}" r="13" fill="#FFF1B3" opacity=".5"/><rect x="${x - 6}" y="${y.toFixed(1)}" width="12" height="18" fill="${c}" stroke="#3B2A20" stroke-width="2"/><rect x="${x - 6}" y="${(y + 6).toFixed(1)}" width="12" height="5" fill="#FFF1B3"/>`;
    })
    .join("")}
  <path d="M200 186 V150" stroke="#5C3A21" stroke-width="3"/>
  <path d="M200 150 H226 L220 158 L226 166 H200 Z" fill="#1E1A1C" stroke="#3B2A20" stroke-width="2"/>
`;

// ── 주간 보스: 먼지 뭉치 몬스터 (좌표계 0 0 200 200) ─────────

const dustBody = (fill: string, spot: string) => `
  <path d="M40 150 Q20 140 30 118 Q14 100 34 84 Q30 58 58 56 Q66 30 94 40 Q112 22 132 42 Q160 38 162 66 Q186 76 172 100 Q190 120 170 136 Q176 162 148 160 Q132 180 104 168 Q78 184 64 164 Q44 170 40 150 Z" fill="${fill}" stroke="#3B2A20" stroke-width="4"/>
  <circle cx="64" cy="80" r="8" fill="${spot}"/><circle cx="148" cy="120" r="10" fill="${spot}"/><circle cx="120" cy="58" r="6" fill="${spot}"/>
  <path d="M70 168 L64 186 M130 166 L136 186" stroke="#3B2A20" stroke-width="6"/>`;

export const DUST_MONSTER = `
  ${dustBody("#7D7378", "#4A4248")}
  <path d="M66 92 L90 102 M134 92 L110 102" stroke="#1E1A1C" stroke-width="5"/>
  <circle cx="82" cy="112" r="9" fill="#FFFFFF" stroke="#1E1A1C" stroke-width="3"/><circle cx="84" cy="114" r="4" fill="#1E1A1C"/>
  <circle cx="118" cy="112" r="9" fill="#FFFFFF" stroke="#1E1A1C" stroke-width="3"/><circle cx="116" cy="114" r="4" fill="#1E1A1C"/>
  <path d="M80 140 Q100 128 120 140" stroke="#1E1A1C" stroke-width="4" fill="none"/>
  <path d="M30 60 l6 6 M170 50 l-6 8 M180 150 l-8 -2" stroke="#4A4248" stroke-width="4"/>
`;

export const DUST_MONSTER_PURIFIED = `
  ${dustBody("#D8C8F4", "#FFFFFF")}
  <path d="M74 112 Q82 102 90 112 M110 112 Q118 102 126 112" stroke="#3B2A20" stroke-width="4" fill="none"/>
  <ellipse cx="68" cy="126" rx="8" ry="5" fill="#FF9EAA"/><ellipse cx="132" cy="126" rx="8" ry="5" fill="#FF9EAA"/>
  <path d="M88 132 Q100 146 112 132 Z" fill="#E05A4F" stroke="#3B2A20" stroke-width="2.5"/>
  ${[
    [30, 50],
    [176, 44],
    [184, 150],
    [20, 150],
  ]
    .map(([x, y]) => sparkle(x, y, 8, "#F9D56E"))
    .join("")}
`;
