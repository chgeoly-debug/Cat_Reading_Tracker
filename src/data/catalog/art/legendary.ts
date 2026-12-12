// 전설(비밀 퍼즐 보상) · 주말 특별(주간 보스 보상) 아이템 SVG 마크업
// 좌표계 0 0 200 200, 기준 캐릭터 '모모' 위에 맞춤 (정수리 y≈45, 목 y≈132, 오른발 120,188)

const O = "#2D2A3E";

const star = (x: number, y: number, r: number, fill: string) =>
  `<path d="M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z" fill="${fill}" stroke="${O}" stroke-width="1.5"/>`;

export const LEGENDARY_SVG: Record<string, string> = {
  // ── 전설 ──
  "hat-starlight-crown": `
    <path d="M62 56 L58 22 L80 40 L100 14 L120 40 L142 22 L138 56 Z" fill="#FFD43B" stroke="${O}" stroke-width="3"/>
    <rect x="60" y="50" width="80" height="10" fill="#FF9F43" stroke="${O}" stroke-width="3"/>
    <circle cx="100" cy="36" r="6" fill="#3FA9F5" stroke="${O}" stroke-width="2"/>
    <circle cx="78" cy="46" r="4" fill="#FF5A5F" stroke="${O}" stroke-width="1.5"/>
    <circle cx="122" cy="46" r="4" fill="#4CD38A" stroke="${O}" stroke-width="1.5"/>
    ${star(100, 8, 7, "#FFF1B3")}
    ${star(56, 16, 4, "#FFF4E0")}
    ${star(146, 16, 4, "#FFF4E0")}`,
  "prop-golden-quill": `
    <path d="M142 192 L170 112" stroke="#8B5A2B" stroke-width="5"/>
    <path d="M170 112 Q160 76 186 46 Q194 82 178 112 Q174 120 170 112 Z" fill="#FFD43B" stroke="${O}" stroke-width="3"/>
    <path d="M172 108 Q176 82 186 56" stroke="#FF9F43" stroke-width="2.5" fill="none"/>
    <path d="M168 92 L160 88 M170 80 L162 74 M178 98 L186 92 M180 84 L188 76" stroke="#FF9F43" stroke-width="2"/>
    <path d="M138 192 L146 178 L148 192 Z" fill="#3B4BA8" stroke="${O}" stroke-width="2"/>
    ${star(152, 60, 5, "#FFF1B3")}`,
  "outfit-starlight-cape": `
    <path d="M72 128 Q36 166 46 196 H84 Q76 164 90 134 Z" fill="#3B4BA8" stroke="${O}" stroke-width="3"/>
    <path d="M128 128 Q164 166 154 196 H116 Q124 164 110 134 Z" fill="#3B4BA8" stroke="${O}" stroke-width="3"/>
    <path d="M70 126 Q100 142 130 126 L132 134 Q100 150 68 134 Z" fill="#5468E0" stroke="${O}" stroke-width="3"/>
    <circle cx="100" cy="138" r="7" fill="#FFD43B" stroke="${O}" stroke-width="2"/>
    ${star(58, 172, 5, "#FFF1B3")}${star(70, 152, 3.5, "#FFF4E0")}${star(142, 170, 5, "#FFF1B3")}${star(132, 154, 3.5, "#FFF4E0")}`,

  // ── 주말 특별 ──
  "prop-dust-plush": `
    <path d="M140 186 Q128 182 132 170 Q124 160 134 152 Q134 140 148 140 Q154 128 166 136 Q180 136 178 150 Q190 158 180 170 Q184 186 168 186 Q156 194 140 186 Z" fill="#D8C8F4" stroke="${O}" stroke-width="3"/>
    <path d="M146 162 Q150 157 154 162 M162 162 Q166 157 170 162" stroke="${O}" stroke-width="2.5" fill="none"/>
    <ellipse cx="142" cy="170" rx="4" ry="2.5" fill="#FF8FAB"/><ellipse cx="174" cy="170" rx="4" ry="2.5" fill="#FF8FAB"/>
    <path d="M154 172 Q158 177 162 172" stroke="${O}" stroke-width="2" fill="none"/>
    ${star(186, 136, 4, "#FFD43B")}`,
  "hat-weekend-sunhat": `
    <ellipse cx="100" cy="54" rx="64" ry="13" fill="#FFC46B" stroke="${O}" stroke-width="3"/>
    <path d="M70 52 Q70 20 100 20 Q130 20 130 52 Z" fill="#FFC46B" stroke="${O}" stroke-width="3"/>
    <path d="M70 44 Q100 52 130 44 L130 52 Q100 60 70 52 Z" fill="#7CCBFF" stroke="${O}" stroke-width="2"/>
    <path d="M128 48 L146 40 L142 58 Z" fill="#7CCBFF" stroke="${O}" stroke-width="2"/>
    <circle cx="80" cy="44" r="5" fill="#FFF4E0" stroke="${O}" stroke-width="1.5"/><circle cx="80" cy="44" r="2" fill="#FF9F43"/>
    <path d="M44 56 H156" stroke="#E2B184" stroke-width="1.5"/>`,
  "outfit-picnic-apron": `
    <path d="M76 140 H124 L130 190 H70 Z" fill="#FFF4E0" stroke="${O}" stroke-width="3"/>
    <path d="M86 140 V190 M100 140 V190 M114 140 V190 M73 156 H127 M72 172 H128" stroke="#F28B82" stroke-width="5"/>
    <path d="M76 140 Q100 132 124 140" stroke="${O}" stroke-width="3" fill="none"/>
    <path d="M78 140 Q72 128 70 126 M122 140 Q128 128 130 126" stroke="#FF5A5F" stroke-width="4"/>
    <rect x="88" y="160" width="24" height="14" fill="#FFB4C2" stroke="${O}" stroke-width="2"/>`,
};
