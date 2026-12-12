// 얼굴 아이템 SVG (좌표계 0 0 200 200, 기준 캐릭터 '모모'의 두 눈 78/122,88 에 맞춤) · 카툰 스티커 스타일
import { S, SD, line } from "./stroke";

const heart = (x: number, y: number) =>
  `M ${x} ${y + 13} C ${x - 24} ${y - 1}, ${x - 12} ${y - 18}, ${x} ${y - 6} C ${x + 12} ${y - 18}, ${x + 24} ${y - 1}, ${x} ${y + 13} Z`;

export const FACE_SVG: Record<string, string> = {
  "face-round-glasses": `
    <path d="M64 86 L46 81 M136 86 L154 81" ${line(3.5)}/>
    <circle cx="78" cy="88" r="15" fill="#DFF4FF" fill-opacity=".35" stroke="#FF7F3F" stroke-width="5"/>
    <circle cx="122" cy="88" r="15" fill="#DFF4FF" fill-opacity=".35" stroke="#FF7F3F" stroke-width="5"/>
    <circle cx="78" cy="88" r="17.5" fill="none" ${SD}/><circle cx="78" cy="88" r="12.5" fill="none" ${SD}/>
    <circle cx="122" cy="88" r="17.5" fill="none" ${SD}/><circle cx="122" cy="88" r="12.5" fill="none" ${SD}/>
    <path d="M94 86 Q100 80 106 86" ${line(4)}/>
    <path d="M70 80 Q74 77 78 78 M114 80 Q118 77 122 78" ${line(2.5, "#fff")}/>`,
  "face-goggles": `
    <rect x="42" y="82" width="116" height="12" rx="6" fill="#5B6B8C" ${SD}/>
    <circle cx="78" cy="88" r="17" fill="#8FE8FF" fill-opacity=".6" stroke="#FFB627" stroke-width="6"/>
    <circle cx="122" cy="88" r="17" fill="#8FE8FF" fill-opacity=".6" stroke="#FFB627" stroke-width="6"/>
    <circle cx="78" cy="88" r="20" fill="none" ${S}/><circle cx="78" cy="88" r="14" fill="none" ${SD}/>
    <circle cx="122" cy="88" r="20" fill="none" ${S}/><circle cx="122" cy="88" r="14" fill="none" ${SD}/>
    <rect x="93" y="83" width="14" height="9" rx="4" fill="#FFB627" ${SD}/>
    <path d="M70 81 Q74 77 80 78 M114 81 Q118 77 124 78" ${line(3, "#fff")}/>`,
  "face-heart-glasses": `
    <path d="M60 86 L46 81 M140 86 L154 81" ${line(3.5)}/>
    <path d="${heart(78, 88)}" fill="#FF6B9A" fill-opacity=".92" ${S}/>
    <path d="${heart(122, 88)}" fill="#FF6B9A" fill-opacity=".92" ${S}/>
    <path d="M93 84 Q100 79 107 84" ${line(3.5)}/>
    <path d="M68 84 Q71 80 75 80 M112 84 Q115 80 119 80" ${line(3, "#fff")}/>`,
};
