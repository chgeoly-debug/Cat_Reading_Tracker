// ─────────────────────────────────────────────
// 세계관 '냥이 도서관' 아트 (좌표계 0 0 400 240)
//  WORLD_LIBRARY_BASE : 항상 깔리는 기본 그림. 스테이지 단계에 따라 흑백→컬러로 복원됨
//  STAGE_DECOR_*      : 단계가 열릴 때 하나씩 더해지는 장식 레이어
// ─────────────────────────────────────────────

import { TOKENS } from "../tokens";

const P = TOKENS.palette;
const BOOKS = ["#F28B82", "#F7B267", "#F9D56E", "#8FD3B0", "#86C5F0", "#B8A2E3", "#F7A1C4", "#7FD1C7"];

/** 결정적 의사난수로 책 한 줄 만들기 */
function shelfRow(x0: number, x1: number, baseY: number, seed: number): string {
  let s = seed;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  let out = "";
  for (let x = x0; x < x1 - 6; ) {
    const w = 7 + Math.floor(rnd() * 6);
    const h = 20 + Math.floor(rnd() * 12);
    const tilt = rnd() < 0.08 ? ` transform="rotate(-8 ${x + w / 2} ${baseY})"` : "";
    out += `<rect x="${x}" y="${baseY - h}" width="${w - 1}" height="${h}" rx="1.5" fill="${BOOKS[Math.floor(rnd() * BOOKS.length)]}"${tilt}/>`;
    x += w;
  }
  return out;
}

function shelf(x: number, w: number, seed: number): string {
  const rows = [70, 112, 154];
  return `
    <rect x="${x}" y="30" width="${w}" height="152" rx="6" fill="#C9935E" stroke="#8B5A2B" stroke-width="3"/>
    ${rows.map((y, i) => `${shelfRow(x + 5, x + w - 4, y, seed + i * 7)}<rect x="${x + 2}" y="${y}" width="${w - 4}" height="6" fill="#8B5A2B"/>`).join("\n    ")}`;
}

export const WORLD_LIBRARY_BASE = `
  <defs>
    <linearGradient id="world-wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FCE3C8"/>
      <stop offset="1" stop-color="#F8D2B0"/>
    </linearGradient>
  </defs>
  <rect width="400" height="240" fill="url(#world-wall)"/>
  <path d="M0 26 H400" stroke="#E9B98C" stroke-width="5"/>
  ${shelf(6, 96, 3)}
  ${shelf(298, 96, 19)}
  <path d="M150 182 V78 Q200 22 250 78 V182 Z" fill="${P.sky}" stroke="#8B5A2B" stroke-width="6"/>
  <path d="M200 40 V182 M152 112 H248" stroke="#8B5A2B" stroke-width="4"/>
  <ellipse cx="176" cy="92" rx="14" ry="6" fill="#fff"/>
  <ellipse cx="226" cy="140" rx="11" ry="5" fill="#fff" opacity=".85"/>
  ${[126, 274].map((x) => `<path d="M${x} 74 V84 M${x - 8} 84 H${x + 8}" stroke="#8B5A2B" stroke-width="3"/><path d="M${x - 9} 62 H${x + 9} L${x + 6} 74 H${x - 6} Z" fill="#F6C343" stroke="#8B5A2B" stroke-width="2"/>`).join("\n  ")}
  <circle cx="122" cy="166" r="12" fill="${P.sky}" stroke="#8B5A2B" stroke-width="2.5"/>
  <path d="M116 160 Q122 156 128 162 M114 170 Q120 174 126 168" stroke="#8FD3B0" stroke-width="3" fill="none"/>
  <path d="M122 178 V184 M112 186 H132" stroke="#8B5A2B" stroke-width="3"/>
  <path d="M268 182 L272 162 H292 L296 182 Z" fill="#E59866" stroke="#8B5A2B" stroke-width="2.5"/>
  <path d="M282 162 Q270 144 276 132 M282 162 Q284 142 292 134 M282 162 Q296 150 300 144" stroke="#5FAE84" stroke-width="3" fill="none"/>
  <rect y="182" width="400" height="58" fill="#E2B184"/>
  <path d="M0 198 H400 M0 218 H400" stroke="#D29E6E" stroke-width="2"/>
  <ellipse cx="200" cy="212" rx="128" ry="20" fill="${P.lavender}" opacity=".85"/>
  <ellipse cx="200" cy="212" rx="100" ry="13" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 5" opacity=".8"/>
`;

/** 1단계: 창 양옆 벽등이 켜짐 */
export const STAGE_DECOR_LAMP = `
  ${[126, 274].map((x) => `<circle cx="${x}" cy="70" r="24" fill="#FFF3B0" opacity=".45" class="anim-glow"/><path d="M${x - 6} 74 H${x + 6} L${x} 82 Z" fill="#FFF8D6"/>`).join("\n  ")}
`;

/** 2단계: 창으로 햇살이 들고 화분에 꽃이 핌 */
export const STAGE_DECOR_SUNBEAM = `
  <path d="M154 90 L250 90 L300 240 L110 240 Z" fill="#FFF6C9" opacity=".35"/>
  <circle cx="276" cy="130" r="6" fill="${P.blush}"/><circle cx="276" cy="130" r="2.4" fill="#F7B267"/>
  <circle cx="292" cy="132" r="6" fill="${P.butter}"/><circle cx="292" cy="132" r="2.4" fill="#F7B267"/>
  <circle cx="300" cy="142" r="5" fill="${P.lavender}"/><circle cx="300" cy="142" r="2" fill="#F7B267"/>
`;

/** 3단계: 알록달록 가랜드 */
export const STAGE_DECOR_GARLAND = `
  <path d="M0 40 Q100 74 200 42 Q300 74 400 40" stroke="#B88A5A" stroke-width="2" fill="none"/>
  ${[18, 48, 78, 108, 138, 168, 232, 262, 292, 322, 352, 382]
    .map((x, i) => {
      const y = 40 + 26 * Math.sin((Math.PI * ((x % 200) / 200)));
      return `<path d="M${x - 8} ${y.toFixed(1)} L${x + 8} ${y.toFixed(1)} L${x} ${(y + 16).toFixed(1)} Z" fill="${BOOKS[i % BOOKS.length]}"/>`;
    })
    .join("\n  ")}
`;

/** 4단계: 반짝이는 별과 떠다니는 책 */
export const STAGE_DECOR_SPARKLE = `
  ${[
    [40, 20],
    [130, 40],
    [270, 30],
    [360, 22],
    [330, 70],
    [70, 60],
    [175, 60],
  ]
    .map(([x, y], i) => `<path d="M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2} Z" fill="#FFF7B8" class="anim-twinkle" style="animation-delay:${i * 0.25}s"/>`)
    .join("\n  ")}
  <g class="anim-float">
    <path d="M226 64 Q238 58 250 64 L250 78 Q238 72 226 78 Z" fill="#fff" stroke="#B88A5A" stroke-width="1.5"/>
    <path d="M250 64 Q262 58 274 64 L274 78 Q262 72 250 78 Z" fill="#fff" stroke="#B88A5A" stroke-width="1.5"/>
  </g>
`;
