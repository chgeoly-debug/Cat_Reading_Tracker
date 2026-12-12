// 배경 아이템 SVG (좌표계 0 0 400 240) · 2D 카툰 스타일
//  위쪽 약 44 는 헤더에 가려지고, 모바일 세로 화면에서는 가운데(x 약 62~338)만 보입니다.
//  캐릭터가 가운데 아래에 서므로 바닥(y 180 아래)은 비교적 단순하게 그립니다.

import { S, SD, line, sparkle, star5 } from "./stroke";

const BOOKS = ["#FF5A5F", "#FF9F43", "#FFD43B", "#4CD38A", "#3FA9F5", "#A67CFF", "#FF8FB8"];

function books(x0: number, x1: number, baseY: number, seed: number): string {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280), s / 233280);
  let out = "";
  for (let x = x0; x < x1 - 7; ) {
    const w = 8 + Math.floor(rnd() * 5);
    const h = 20 + Math.floor(rnd() * 8);
    out += `<rect x="${x}" y="${baseY - h}" width="${w - 1}" height="${h}" rx="2" fill="${BOOKS[Math.floor(rnd() * BOOKS.length)]}" ${SD}/>`;
    x += w;
  }
  return out;
}

function pine(x: number, y: number, s: number, fill: string): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-5" y="-2" width="10" height="26" rx="3" fill="#B86A34" ${SD}/>
    <path d="M0 -64 Q-10 -46 -30 -14 Q0 -6 30 -14 Q10 -46 0 -64 Z" fill="${fill}" ${S}/>
    <path d="M0 -40 Q-14 -20 -34 6 Q0 14 34 6 Q14 -20 0 -40 Z" fill="${fill}" ${S}/>
  </g>`;
}

const flowerDot = (x: number, y: number, c: string) =>
  `<circle cx="${x}" cy="${y}" r="5" fill="${c}" ${SD}/><circle cx="${x}" cy="${y}" r="1.8" fill="#FF9F43"/>`;

export const BACKGROUND_SVG: Record<string, string> = {
  "bg-room": `
    <rect width="400" height="240" fill="#FFF1E4"/>
    ${Array.from({ length: 7 }, (_, r) => Array.from({ length: 15 }, (_, c) => `<circle cx="${c * 30 + (r % 2 ? 30 : 15)}" cy="${r * 24 + 12}" r="3" fill="#FFD3B8"/>`).join("")).join("")}
    <rect x="34" y="48" width="92" height="80" rx="14" fill="#BFE8FF" ${S}/>
    <ellipse cx="62" cy="74" rx="16" ry="7" fill="#fff"/><ellipse cx="102" cy="100" rx="12" ry="5" fill="#fff" opacity=".85"/>
    <path d="M80 50 V126 M36 88 H124" ${line(5)}/>
    <path d="M80 50 V126 M36 88 H124" ${line(2.5, "#C97B3F")}/>
    <path d="M26 42 Q48 84 34 136 H22 Z M134 42 Q112 84 126 136 H138 Z" fill="#FF8FB8" ${S}/>
    <rect x="288" y="56" width="92" height="132" rx="8" fill="#C97B3F" ${S}/>
    <rect x="296" y="64" width="76" height="116" rx="5" fill="#7B4526" ${SD}/>
    ${books(299, 370, 100, 5)}<rect x="292" y="100" width="84" height="6" rx="3" fill="#E9A468" ${SD}/>
    ${books(299, 370, 140, 11)}<rect x="292" y="140" width="84" height="6" rx="3" fill="#E9A468" ${SD}/>
    <rect x="304" y="154" width="22" height="22" rx="6" fill="#4CD38A" ${SD}/>
    <circle cx="350" cy="164" r="11" fill="#FFD43B" ${SD}/>
    <rect x="-4" y="184" width="408" height="60" fill="#F2B880" ${S}/>
    <path d="M0 204 H400 M0 224 H400" ${line(2, "#D9935A")}/>
    <ellipse cx="200" cy="214" rx="124" ry="20" fill="#FFB8C9" ${S}/>
    <ellipse cx="200" cy="214" rx="98" ry="13" fill="none" ${line(2.5, "#fff")} stroke-dasharray="7 6"/>`,

  "bg-forest": `
    <defs>
      <linearGradient id="bg-forest-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD6FF"/><stop offset="1" stop-color="#E4F7FF"/></linearGradient>
    </defs>
    <rect width="400" height="240" fill="url(#bg-forest-sky)"/>
    <circle class="glow" cx="336" cy="58" r="36" fill="#FFE66D" opacity=".35"/>
    <circle cx="336" cy="58" r="22" fill="#FFD43B" ${S}/>
    <path d="M70 70 Q74 56 90 60 Q100 48 114 58 Q128 56 126 70 Z" fill="#fff" ${SD}/>
    <path d="M196 56 Q200 46 212 48 Q220 40 230 48 Q240 48 238 56 Z" fill="#fff" ${SD}/>
    <path d="M-4 170 Q80 120 200 156 Q300 130 404 160 V244 H-4 Z" fill="#8FE3B4" ${S}/>
    ${pine(40, 150, 1, "#2FB872")}${pine(84, 166, 0.8, "#4CD38A")}${pine(330, 150, 1.1, "#2FB872")}${pine(372, 168, 0.8, "#4CD38A")}
    <rect x="-4" y="194" width="408" height="50" fill="#4CD38A" ${S}/>
    <path d="M110 202 L290 202 L322 238 L78 238 Z" fill="#FF7A85" ${S}/>
    <path d="M140 202 L126 238 M170 202 L165 238 M200 202 V238 M230 202 L235 238 M260 202 L275 238 M94 220 H306" ${line(3.5, "#fff")} opacity=".85"/>
    ${flowerDot(30, 214, "#FFE66D")}${flowerDot(58, 226, "#FF8FB8")}${flowerDot(348, 214, "#FFE66D")}${flowerDot(378, 226, "#FF8FB8")}`,

  "bg-library": `
    <rect width="400" height="240" fill="#8A4F2A"/>
    ${[0, 1, 2]
      .map((r) => {
        const y = 52 + r * 46;
        return `${books(6, 394, y, 3 + r * 17)}<rect x="-4" y="${y}" width="408" height="8" rx="3" fill="#E9A468" ${SD}/>`;
      })
      .join("")}
    <path d="M140 196 V110 A60 60 0 0 1 260 110 V196 Z" fill="#5B3418" ${S}/>
    <path d="M150 196 V112 A50 50 0 0 1 250 112 V196 Z" fill="#FFE9B8" ${SD}/>
    <circle class="glow anim-glow" cx="200" cy="120" r="60" fill="#FFF3A8" opacity=".5"/>
    ${star5(200, 100, 14, "#FFD43B")}
    ${sparkle(170, 130, 5, "#fff")}${sparkle(232, 124, 4, "#fff")}
    <rect x="-4" y="190" width="408" height="54" fill="#C97B3F" ${S}/>
    <path d="M0 210 H400 M0 228 H400" ${line(2, "#A8602F")}/>
    <ellipse cx="200" cy="216" rx="130" ry="20" fill="#5468E0" ${S}/>
    <ellipse cx="200" cy="216" rx="104" ry="13" fill="none" ${line(3, "#FFD43B")}/>`,

  "bg-space": `
    <defs>
      <radialGradient id="bg-space-sky" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#5A4FD6"/><stop offset="1" stop-color="#211A5E"/></radialGradient>
    </defs>
    <rect width="400" height="240" fill="url(#bg-space-sky)"/>
    ${[
      [30, 60, 4], [90, 30, 3], [150, 70, 5], [250, 40, 3], [300, 90, 4], [370, 50, 5], [60, 140, 3], [350, 150, 3], [200, 120, 2.5], [120, 110, 3],
    ]
      .map(([x, y, r], i) => `<g class="${i % 2 ? "anim-twinkle" : ""}">${sparkle(x, y, r * 1.6, i % 3 ? "#FFFFFF" : "#FFE66D", false)}</g>`)
      .join("")}
    <circle cx="80" cy="90" r="30" fill="#FF8FB8" ${S}/>
    <ellipse cx="80" cy="90" rx="50" ry="12" fill="none" ${line(8)} transform="rotate(-14 80 90)"/>
    <ellipse cx="80" cy="90" rx="50" ry="12" fill="none" ${line(4.5, "#FFD43B")} transform="rotate(-14 80 90)"/>
    <path d="M58 82 Q80 74 102 84" ${line(3, "#FFB8D0")}/>
    <circle cx="320" cy="70" r="20" fill="#5FE0D0" ${S}/>
    <circle cx="312" cy="64" r="5" fill="#B8F5EE"/><circle cx="328" cy="78" r="3.5" fill="#B8F5EE"/>
    <path d="M300 130 Q340 116 356 150 Q330 136 300 130 Z" fill="#FFE66D" ${SD} opacity=".9"/>
    <path d="M-4 200 Q100 176 200 190 Q300 204 404 184 V244 H-4 Z" fill="#B8A8E8" ${S}/>
    <circle cx="90" cy="214" r="9" fill="#9886D6" ${SD}/><circle cx="300" cy="210" r="7" fill="#9886D6" ${SD}/><circle cx="210" cy="226" r="5" fill="#9886D6" ${SD}/>`,

  "bg-castle": `
    <defs>
      <linearGradient id="bg-castle-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA8C5"/><stop offset=".65" stop-color="#FFE3B8"/></linearGradient>
    </defs>
    <rect width="400" height="240" fill="url(#bg-castle-sky)"/>
    <circle class="glow" cx="70" cy="118" r="44" fill="#FFE66D" opacity=".35"/>
    <circle cx="70" cy="118" r="28" fill="#FFC46B" ${S}/>
    <path d="M-4 170 Q120 140 260 160 Q340 170 404 150 V244 H-4 Z" fill="#8FE3B4" ${S}/>
    <g transform="translate(250 58)">
      <rect x="-20" y="40" width="140" height="80" rx="4" fill="#FFF1DE" ${S}/>
      ${[-20, 10, 40, 70, 100].map((x) => `<rect x="${x}" y="30" width="16" height="14" rx="2" fill="#FFF1DE" ${SD}/>`).join("")}
      <rect x="-40" y="10" width="34" height="110" rx="4" fill="#FFE4C4" ${S}/>
      <path d="M-46 12 L-23 -24 L0 12 Z" fill="#FF6B9A" ${S}/>
      <rect x="104" y="10" width="34" height="110" rx="4" fill="#FFE4C4" ${S}/>
      <path d="M98 12 L121 -24 L144 12 Z" fill="#A67CFF" ${S}/>
      <path d="M30 120 V84 Q50 64 70 84 V120 Z" fill="#C97B3F" ${S}/>
      <rect x="-30" y="40" width="14" height="18" rx="7" fill="#7CCBFF" ${SD}/><rect x="114" y="40" width="14" height="18" rx="7" fill="#7CCBFF" ${SD}/>
      <path d="M-23 -24 V-40" ${line(2.5)}/><path d="M-23 -40 H-8 L-12 -34 L-8 -28 H-23 Z" fill="#FFD43B" ${SD}/>
    </g>
    <rect x="-4" y="196" width="408" height="48" fill="#4CD38A" ${S}/>
    <path d="M150 244 Q190 216 200 196 Q214 216 260 244 Z" fill="#FFE3B8" ${SD}/>
    ${flowerDot(40, 214, "#FF8FB8")}${flowerDot(110, 228, "#FFE66D")}${flowerDot(330, 220, "#FFFFFF")}`,
};
