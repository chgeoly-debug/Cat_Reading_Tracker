// 모자 아이템 SVG (좌표계 0 0 200 200, 기준 캐릭터 '모모'의 정수리 y≈45 에 맞춤) · 카툰 스티커 스타일
import { INK, S, SD, line, sparkle, star5 } from "./stroke";

function flower(x: number, y: number, petal: string): string {
  let out = "";
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    out += `<circle cx="${(x + 5.5 * Math.cos(a)).toFixed(1)}" cy="${(y + 5.5 * Math.sin(a)).toFixed(1)}" r="5.2" fill="${petal}" ${SD}/>`;
  }
  return `${out}<circle cx="${x}" cy="${y}" r="3.6" fill="#FFB627" ${SD}/>`;
}

export const HAT_SVG: Record<string, string> = {
  "hat-grad": `
    <path d="M70 40 V56 Q100 70 130 56 V40 Z" fill="#3B4BA8" ${S}/>
    <path d="M100 19 L156 36 L100 53 L44 36 Z" fill="#5468E0" ${S}/>
    <path d="M60 36 L100 24 L140 36" ${line(2, "#8D9BFF")}/>
    <circle cx="100" cy="36" r="4" fill="#FFD43B" ${SD}/>
    <path d="M100 36 Q130 40 146 44 L147 62" ${line(3.5, "#FFD43B")}/>
    <path d="M141 62 Q147 60 153 62 L150 76 H144 Z" fill="#FFD43B" ${SD}/>`,
  "hat-astronaut": `
    <ellipse cx="100" cy="146" rx="44" ry="10" fill="#EEF1F8" ${S}/>
    <circle cx="100" cy="86" r="64" fill="#8FD6FF" fill-opacity=".22" stroke="#FFFFFF" stroke-width="8"/>
    <circle cx="100" cy="86" r="68" fill="none" ${S}/>
    <circle cx="100" cy="86" r="60" fill="none" ${SD} opacity=".5"/>
    <path d="M54 62 Q64 36 92 30" ${line(7, "#fff")} opacity=".9"/>
    <path d="M140 124 Q150 114 154 102" ${line(4, "#fff")} opacity=".7"/>
    <circle cx="44" cy="86" r="6" fill="#FF5A5F" ${SD}/>
    <circle cx="156" cy="86" r="6" fill="#4CD38A" ${SD}/>`,
  "hat-flower": `
    <path d="M54 64 Q100 26 146 64" ${line(8, INK)}/>
    <path d="M54 64 Q100 26 146 64" ${line(4.5, "#4CD38A")}/>
    <path d="M84 46 Q78 38 72 42 Q76 50 84 46 Z M116 46 Q122 38 128 42 Q124 50 116 46 Z" fill="#4CD38A" ${SD}/>
    ${flower(60, 58, "#FF8FB8")}
    ${flower(76, 46, "#FFE66D")}
    ${flower(92, 40, "#C3A6FF")}
    ${flower(108, 40, "#FF8FB8")}
    ${flower(124, 46, "#FFE66D")}
    ${flower(140, 58, "#C3A6FF")}`,
  "hat-crown": `
    <path d="M64 54 L66 18 Q76 26 84 34 L100 8 L116 34 Q124 26 134 18 L136 54 Z" fill="#FFD43B" ${S}/>
    <path d="M72 46 L74 28 M126 46 L128 28" ${line(2.5, "#FFF3A8")}/>
    <rect x="61" y="44" width="78" height="13" rx="6" fill="#FFB627" ${S}/>
    <circle cx="82" cy="50.5" r="4.5" fill="#FF5A5F" ${SD}/>
    <circle cx="100" cy="50.5" r="5" fill="#3FA9F5" ${SD}/>
    <circle cx="118" cy="50.5" r="4.5" fill="#4CD38A" ${SD}/>
    <circle cx="66" cy="16" r="4.5" fill="#FF6B9A" ${SD}/>
    <circle cx="100" cy="7" r="5" fill="#FF6B9A" ${SD}/>
    <circle cx="134" cy="16" r="4.5" fill="#FF6B9A" ${SD}/>`,
  "hat-beret": `
    <g transform="rotate(-10 96 44)">
      <path d="M92 30 Q93 20 99 22 Q101 26 99 32 Z" fill="#E8434A" ${SD}/>
      <ellipse cx="96" cy="44" rx="50" ry="17" fill="#FF5A5F" ${S}/>
      <path d="M58 40 Q96 28 134 40" ${line(4, "#FF9A9E")}/>
      <path d="M50 48 Q96 62 142 48" ${line(2.5, "#E8434A")}/>
    </g>`,
  "hat-party": `
    <g transform="rotate(8 100 50)">
      <path d="M100 2 L75 52 Q100 62 125 52 Z" fill="#A67CFF" ${S}/>
      <path d="M90 22 L110 22 M84 36 L116 36" ${line(5, "#FFE66D")}/>
      <circle cx="94" cy="46" r="2.6" fill="#FF8FB8"/><circle cx="108" cy="47" r="2.6" fill="#8FD6FF"/>
      <path d="M75 52 Q100 62 125 52" ${line(6, "#FF8FB8")}/>
      <circle cx="100" cy="-2" r="8" fill="#FFE66D" ${SD}/>
      ${sparkle(118, 4, 5, "#FFF3A8")}
    </g>
    ${star5(70, 20, 5, "#FFE66D")}`,
};
