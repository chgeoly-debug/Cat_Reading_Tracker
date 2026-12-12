// 의상 아이템 SVG (좌표계 0 0 200 200, 기준 캐릭터 '모모'의 목 y≈132, 몸통 y 118~192 에 맞춤) · 카툰 스티커 스타일
import { S, SD, line, star5 } from "./stroke";

const SAEKDONG = ["#FF5A5F", "#FFE66D", "#4CD38A", "#3FA9F5", "#FF8FB8"];

export const OUTFIT_SVG: Record<string, string> = {
  "outfit-scarf": `
    <path d="M117 136 Q126 133 134 134 L139 178 Q130 181 121 180 Z" fill="#FF5A5F" ${S}/>
    <path d="M120 150 L136 148 M121 164 L138 162" ${line(4, "#fff")}/>
    <path d="M122 181 V187 M127 181 V188 M132 180 V187 M137 180 V186" ${line(2.5)}/>
    <path d="M55 121 Q100 146 145 121 L147 136 Q100 162 53 136 Z" fill="#FF5A5F" ${S}/>
    <path d="M60 131 Q100 153 140 131" ${line(3.5, "#fff")} stroke-dasharray="6 6"/>`,
  "outfit-wizard": `
    <path d="M72 122 Q38 160 48 194 L86 194 Q78 160 90 128 Z" fill="#8B5CF6" ${S}/>
    <path d="M128 122 Q162 160 152 194 L114 194 Q122 160 110 128 Z" fill="#8B5CF6" ${S}/>
    <path d="M58 186 Q66 170 64 156 M142 186 Q134 170 136 156" ${line(2.5, "#B79BFF")}/>
    <path d="M72 125 Q100 142 128 125" ${line(10)}/>
    <path d="M72 125 Q100 142 128 125" ${line(5, "#A67CFF")}/>
    <circle cx="100" cy="135" r="6.5" fill="#FFE66D" ${SD}/>
    ${star5(62, 168, 6, "#FFE66D")}${star5(140, 162, 5, "#FFE66D")}${star5(75, 146, 3.5, "#FFF3A8", false)}${star5(130, 182, 3.5, "#FFF3A8", false)}`,
  "outfit-hanbok": `
    <path d="M56 130 Q100 118 144 130 L148 170 Q100 182 52 170 Z" fill="#FFF8EC" ${S}/>
    <g transform="rotate(22 60 150)">
      ${SAEKDONG.map((c, i) => `<rect x="46" y="${132 + i * 8}" width="20" height="8" fill="${c}"/>`).join("")}
      <rect x="46" y="132" width="20" height="40" rx="4" fill="none" ${SD}/>
    </g>
    <g transform="rotate(-22 140 150)">
      ${SAEKDONG.map((c, i) => `<rect x="134" y="${132 + i * 8}" width="20" height="8" fill="${c}"/>`).join("")}
      <rect x="134" y="132" width="20" height="40" rx="4" fill="none" ${SD}/>
    </g>
    <path d="M84 128 L100 152 L116 128" ${line(9)}/>
    <path d="M84 128 L100 152 L116 128" ${line(5, "#fff")}/>
    <path d="M106 154 Q94 142 100 156 Q94 168 106 154 Z" fill="#FF5A5F" ${SD}/>
    <path d="M106 154 L100 180 M106 154 L114 178" ${line(8)}/>
    <path d="M106 154 L100 180 M106 154 L114 178" ${line(4.5, "#FF5A5F")}/>`,
  "outfit-bowtie": `
    <path d="M100 140 L78 127 Q74 140 78 153 Z" fill="#FF6B9A" ${S}/>
    <path d="M100 140 L122 127 Q126 140 122 153 Z" fill="#FF6B9A" ${S}/>
    <circle cx="86" cy="135" r="2.2" fill="#fff"/><circle cx="84" cy="146" r="2.2" fill="#fff"/>
    <circle cx="114" cy="135" r="2.2" fill="#fff"/><circle cx="116" cy="146" r="2.2" fill="#fff"/>
    <rect x="93" y="133" width="14" height="14" rx="5" fill="#E8437A" ${S}/>`,
};
