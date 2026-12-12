// 소품 아이템 SVG (좌표계 0 0 200 200, 기준 캐릭터 '모모'의 오른쪽 앞발 옆 150,160 에 맞춤) · 카툰 스티커 스타일
import { S, SD, line, star5 } from "./stroke";

export const PROP_SVG: Record<string, string> = {
  "prop-magnifier": `
    <path d="M150 188 L163 160" ${line(12)}/>
    <path d="M150 188 L163 160" ${line(7, "#C47A3D")}/>
    <circle cx="172" cy="140" r="22" fill="#CFF3FF" fill-opacity=".7" stroke="#5B6B8C" stroke-width="6"/>
    <circle cx="172" cy="140" r="25" fill="none" ${S}/><circle cx="172" cy="140" r="19" fill="none" ${SD}/>
    <path d="M160 132 Q164 124 172 123" ${line(3.5, "#fff")}/>`,
  "prop-wand": `
    <path d="M140 188 L166 124" ${line(9)}/>
    <path d="M140 188 L166 124" ${line(5, "#7C5CFF")}/>
    <path d="M160 138 L165 126" ${line(4, "#fff")}/>
    ${star5(170, 110, 15, "#FFE66D")}
    <g class="anim-twinkle">
      ${star5(190, 90, 5, "#FF8FB8")}${star5(150, 94, 4, "#8FD6FF")}${star5(193, 124, 4, "#FFF3A8")}
    </g>`,
  "prop-scroll": `
    <g transform="rotate(-12 160 158)">
      <rect x="140" y="130" width="40" height="56" fill="#FFF3D6" ${S}/>
      <path d="M150 142 V176 M160 142 V170 M170 142 V176" ${line(2.5, "#7A5A3A")} stroke-dasharray="5 4"/>
      <rect x="133" y="123" width="54" height="10" rx="5" fill="#C47A3D" ${S}/>
      <rect x="133" y="182" width="54" height="10" rx="5" fill="#C47A3D" ${S}/>
      <path d="M176 187 L182 200" ${line(4, "#FF5A5F")}/>
    </g>`,
  "prop-palette": `
    <path d="M140 152 C138 126 186 118 192 146 C196 166 180 170 172 164 C164 158 158 170 162 178 C166 190 142 186 140 152 Z" fill="#FFE3B8" ${S}/>
    <circle cx="152" cy="142" r="5.5" fill="#FF5A5F" ${SD}/>
    <circle cx="166" cy="134" r="5.5" fill="#FFE66D" ${SD}/>
    <circle cx="180" cy="140" r="5.5" fill="#4CD38A" ${SD}/>
    <circle cx="184" cy="155" r="5" fill="#3FA9F5" ${SD}/>
    <circle cx="150" cy="160" r="5.5" fill="#A67CFF" ${SD}/>
    <path d="M136 190 L182 117" ${line(8)}/>
    <path d="M136 190 L182 117" ${line(4, "#C47A3D")}/>
    <path d="M182 117 Q190 102 194 108 Q192 118 184 120 Z" fill="#FF8FB8" ${SD}/>`,
  "prop-balloon": `
    <path d="M124 186 Q152 140 160 78" ${line(2.5)}/>
    <g class="anim-balloon">
      <path d="M155 79 Q160 72 165 79 Z" fill="#E8434A" ${SD}/>
      <ellipse cx="160" cy="48" rx="23" ry="28" fill="#FF6B7A" ${S}/>
      <ellipse cx="151" cy="37" rx="5" ry="9" fill="#fff" opacity=".7" transform="rotate(20 151 37)"/>
    </g>`,
};
