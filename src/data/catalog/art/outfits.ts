// 아이템 SVG 마크업 (svgContent). 좌표계는 catalog/items.ts 의 FRAME 참고.
// 처음 버전은 기존 React SVG 를 그대로 변환해 만들었습니다.

export const OUTFIT_SVG: Record<string, string> = {
  "outfit-scarf": `
    <g>
    <path d="M118 136 L134 134 L138 178 L120 180 Z" fill="#E53E3E" stroke="#9B2C2C" stroke-width="2"/>
    <path d="M121 150 L135 148 M122 164 L137 162" stroke="#fff" stroke-width="3"/>
    <path d="M121 180 V186 M126 180 V187 M131 179 V186 M136 179 V185" stroke="#9B2C2C" stroke-width="2" stroke-linecap="round"/>
    <path d="M56 122 Q100 146 144 122 L146 136 Q100 160 54 136 Z" fill="#E53E3E" stroke="#9B2C2C" stroke-width="2"/>
    <path d="M60 131 Q100 152 140 131" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="5 5"/>
    </g>
  `,
  "outfit-wizard": `
    <g>
    <path d="M72 122 Q40 160 50 194 L86 194 Q78 160 90 128 Z" fill="#6B46C1" stroke="#44337A" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M128 122 Q160 160 150 194 L114 194 Q122 160 110 128 Z" fill="#6B46C1" stroke="#44337A" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M74 126 Q100 140 126 126" stroke="#6B46C1" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="134" r="5.5" fill="#F6E05E" stroke="#B7791F" stroke-width="1.5"/>
    <polygon points="62.0,164.0 63.6,167.8 67.7,168.1 64.6,170.8 65.5,174.9 62.0,172.7 58.5,174.9 59.4,170.8 56.3,168.1 60.4,167.8" fill="#F6E05E"/>
    <polygon points="140.0,159.0 141.3,162.2 144.8,162.5 142.1,164.7 142.9,168.0 140.0,166.3 137.1,168.0 137.9,164.7 135.2,162.5 138.7,162.2" fill="#F6E05E"/>
    <polygon points="74.0,144.5 74.9,146.7 77.3,146.9 75.5,148.5 76.1,150.8 74.0,149.6 71.9,150.8 72.5,148.5 70.7,146.9 73.1,146.7" fill="#FEFCBF"/>
    <polygon points="130.0,180.5 130.9,182.7 133.3,182.9 131.5,184.5 132.1,186.8 130.0,185.6 127.9,186.8 128.5,184.5 126.7,182.9 129.1,182.7" fill="#FEFCBF"/>
    </g>
  `,
  "outfit-hanbok": `
    <g>
    <path d="M56 130 Q100 118 144 130 L148 170 Q100 182 52 170 Z" fill="#FFF5D6" stroke="#C05621" stroke-width="2.5" stroke-linejoin="round"/>
    <g transform="rotate(22 60 150)">
    <rect x="46" y="132" width="20" height="8" fill="#E53E3E"/>
    <rect x="46" y="140" width="20" height="8" fill="#F6E05E"/>
    <rect x="46" y="148" width="20" height="8" fill="#38A169"/>
    <rect x="46" y="156" width="20" height="8" fill="#3182CE"/>
    <rect x="46" y="164" width="20" height="8" fill="#ED64A6"/>
    </g>
    <g transform="rotate(-22 140 150)">
    <rect x="134" y="132" width="20" height="8" fill="#E53E3E"/>
    <rect x="134" y="140" width="20" height="8" fill="#F6E05E"/>
    <rect x="134" y="148" width="20" height="8" fill="#38A169"/>
    <rect x="134" y="156" width="20" height="8" fill="#3182CE"/>
    <rect x="134" y="164" width="20" height="8" fill="#ED64A6"/>
    </g>
    <path d="M84 128 L100 152 L116 128" stroke="#fff" stroke-width="6" fill="none" stroke-linejoin="round"/>
    <path d="M84 128 L100 152 L116 128" stroke="#C05621" stroke-width="1.5" fill="none"/>
    <path d="M106 154 Q96 144 100 156 Q96 166 106 154 Z" fill="#E53E3E"/>
    <path d="M106 154 L100 180 M106 154 L114 178" stroke="#E53E3E" stroke-width="5" stroke-linecap="round"/>
    </g>
  `,
  "outfit-bowtie": `
    <g>
    <path d="M100 140 L78 128 L78 152 Z" fill="#E53E3E" stroke="#9B2C2C" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M100 140 L122 128 L122 152 Z" fill="#E53E3E" stroke="#9B2C2C" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="86" cy="136" r="2" fill="#fff"/>
    <circle cx="84" cy="146" r="2" fill="#fff"/>
    <circle cx="114" cy="136" r="2" fill="#fff"/>
    <circle cx="116" cy="146" r="2" fill="#fff"/>
    <rect x="94" y="134" width="12" height="12" rx="4" fill="#C53030" stroke="#9B2C2C" stroke-width="2"/>
    </g>
  `,
};
