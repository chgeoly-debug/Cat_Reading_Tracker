// 마을에서만 얻는 아이템 SVG (좌표계 0 0 200 200, 기준 캐릭터 '모모') · 카툰 스티커 스타일
//  마을 책 n권 · 마을 퀘스트 · 마을 보스 보상 (items.ts 의 "마을" 묶음)
import { INK, S, SD, line, sparkle, star5 } from "./stroke";

export const TOWN_SVG: Record<string, string> = {
  // ── 별빛 중앙 도서관 ───────────────────────
  "hat-book-cap": `
    <path d="M48 60 L100 30 L152 60 L146 64 L100 38 L54 64 Z" fill="#3FA9F5" ${S}/>
    <path d="M58 58 Q80 40 100 42 L100 50 Q80 50 62 64 Z" fill="#FFFDF5" ${SD}/>
    <path d="M142 58 Q120 40 100 42 L100 50 Q120 50 138 64 Z" fill="#FFFDF5" ${SD}/>
    <path d="M70 54 Q84 46 96 47 M130 54 Q116 46 104 47" ${line(1.8, "#B9C4E0")}/>
    <path d="M114 44 L116 70 L121 64 L126 69 L124 43" fill="#FF5A5F" ${SD}/>`,
  "prop-star-lantern": `
    <path d="M146 190 L164 140" ${line(9)}/>
    <path d="M146 190 L164 140" ${line(5, "#C47A3D")}/>
    <path d="M164 140 Q172 126 176 118" ${line(2.5)}/>
    <circle class="glow anim-glow" cx="178" cy="100" r="28" fill="#FFE66D" opacity=".35"/>
    <path d="M168 86 Q178 78 188 86 Z" fill="#B86A34" ${SD}/>
    <rect x="164" y="86" width="28" height="30" rx="9" fill="#FFF3A8" ${S}/>
    ${star5(178, 101, 9, "#FFD43B")}
    <path d="M166 116 H190 L186 122 H170 Z" fill="#B86A34" ${SD}/>`,
  "outfit-librarian-badge": `
    <path d="M90 150 L82 184 L92 178 L98 186 L100 154 Z" fill="#3FA9F5" ${SD}/>
    <path d="M110 150 L118 184 L108 178 L102 186 L100 154 Z" fill="#FF5A5F" ${SD}/>
    <circle cx="100" cy="148" r="16" fill="#FFD43B" ${S}/>
    <circle cx="100" cy="148" r="11" fill="#FFF3A8" ${SD}/>
    ${star5(100, 148, 7.5, "#FF9F43")}`,

  // ── 먹물 마을 ─────────────────────────────
  "hat-ink-bandana": `
    <path d="M52 62 Q100 18 148 62 Q100 50 52 62 Z" fill="#5468E0" ${S}/>
    <circle cx="80" cy="46" r="3" fill="#fff"/><circle cx="100" cy="38" r="3" fill="#fff"/><circle cx="120" cy="46" r="3" fill="#fff"/>
    <circle cx="90" cy="54" r="2.4" fill="#fff"/><circle cx="110" cy="54" r="2.4" fill="#fff"/>
    <path d="M146 60 Q160 58 166 70 Q156 72 150 66 Z" fill="#5468E0" ${SD}/>
    <path d="M146 60 Q158 66 158 82 Q150 78 148 68 Z" fill="#3B4BA8" ${SD}/>
    <circle cx="147" cy="61" r="5" fill="#3B4BA8" ${SD}/>`,
  "prop-ink-brush": `
    <path d="M140 190 L170 124" ${line(10)}/>
    <path d="M140 190 L170 124" ${line(6, "#E9A468")}/>
    <path d="M146 176 L150 168 M156 154 L160 146" ${line(2, "#B9733F")}/>
    <path d="M166 128 L178 132 L172 120 Z" fill="#FFD43B" ${SD}/>
    <path d="M168 122 Q170 100 186 92 Q186 110 176 126 Z" fill="${INK}" ${SD}/>
    <path d="M188 104 Q184 112 188 116 Q192 112 188 104 Z" fill="#3B4BA8" ${SD}/>`,
  "outfit-lantern-necklace": `
    <path d="M62 126 Q100 152 138 126" ${line(3)}/>
    ${[
      [72, 136, "#FF5A5F"],
      [86, 143, "#FFD43B"],
      [100, 146, "#4CD38A"],
      [114, 143, "#3FA9F5"],
      [128, 136, "#A67CFF"],
    ]
      .map(
        ([x, y, c]) =>
          `<path d="M${x} ${y} V${Number(y) + 3}" ${line(2)}/><rect x="${Number(x) - 5}" y="${Number(y) + 3}" width="10" height="13" rx="4.5" fill="${c}" ${SD}/><path d="M${Number(x) - 3} ${Number(y) + 16} H${Number(x) + 3}" ${line(2)}/>`,
      )
      .join("")}`,

  // ── 구름 천문대 ───────────────────────────
  "hat-cloud-beanie": `
    <path d="M52 60 Q46 40 66 38 Q70 20 92 26 Q102 12 120 24 Q142 20 140 40 Q156 44 148 60 Q100 52 52 60 Z" fill="#FFFFFF" ${S}/>
    <path d="M64 50 Q80 44 96 48 M108 44 Q124 40 136 48" ${line(2.5, "#D7E6FF")}/>
    ${sparkle(120, 36, 6, "#FFE66D")}
    ${star5(78, 40, 5, "#8FD6FF")}`,
  "prop-telescope": `
    <path d="M150 192 L158 164 M176 192 L162 164" ${line(4)}/>
    <g transform="rotate(-36 168 140)">
      <rect x="136" y="132" width="62" height="18" rx="6" fill="#3FA9F5" ${S}/>
      <rect x="192" y="128" width="12" height="26" rx="4" fill="#FFD43B" ${SD}/>
      <rect x="128" y="135" width="10" height="12" rx="3" fill="#FF9F43" ${SD}/>
      <path d="M150 136 H180" ${line(2.5, "#BFE8FF")}/>
    </g>
    ${sparkle(192, 92, 7, "#FFF3A8")}`,
  "face-star-stickers": `
    ${star5(62, 106, 9, "#FFE66D")}
    ${star5(138, 106, 9, "#FF8FB8")}
    ${sparkle(50, 92, 4.5, "#8FD6FF")}
    ${sparkle(150, 92, 4.5, "#B8F2D8")}`,
};
