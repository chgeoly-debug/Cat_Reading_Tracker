// 아이템 SVG 마크업 (svgContent). 좌표계는 catalog/items.ts 의 FRAME 참고.
// 처음 버전은 기존 React SVG 를 그대로 변환해 만들었습니다.

export const PROP_SVG: Record<string, string> = {
  "prop-magnifier": `
    <g>
    <path d="M150 188 L163 160" stroke="#8B5A2B" stroke-width="8" stroke-linecap="round"/>
    <circle cx="172" cy="140" r="21" fill="#C6F6FF" fill-opacity=".6" stroke="#4A5568" stroke-width="5"/>
    <path d="M160 132 Q164 124 172 123" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
    </g>
  `,
  "prop-wand": `
    <g>
    <path d="M140 188 L166 124" stroke="#2D3748" stroke-width="5" stroke-linecap="round"/>
    <path d="M161 136 L166 124" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <polygon points="170.0,97.0 174.0,106.5 184.3,107.4 176.4,114.1 178.8,124.1 170.0,118.8 161.2,124.1 163.6,114.1 155.7,107.4 166.0,106.5" fill="#F6E05E" stroke="#D69E2E" stroke-width="2" stroke-linejoin="round"/>
    <g class="anim-twinkle">
    <polygon points="188.0,87.0 188.9,90.8 192.8,90.5 189.4,92.5 190.9,96.0 188.0,93.5 185.1,96.0 186.6,92.5 183.2,90.5 187.1,90.8" fill="#FBB6CE"/>
    <polygon points="150.0,92.0 150.7,95.0 153.8,94.8 151.1,96.4 152.4,99.2 150.0,97.2 147.6,99.2 148.9,96.4 146.2,94.8 149.3,95.0" fill="#90CDF4"/>
    <polygon points="192.0,120.5 192.6,123.2 195.3,122.9 193.0,124.3 194.1,126.8 192.0,125.0 189.9,126.8 191.0,124.3 188.7,122.9 191.4,123.2" fill="#FAF089"/>
    </g>
    </g>
  `,
  "prop-scroll": `
    <g transform="rotate(-12 160 158)">
    <rect x="140" y="130" width="40" height="56" fill="#FFF3D6" stroke="#B7791F" stroke-width="2"/>
    <path d="M150 142 V176 M160 142 V170 M170 142 V176" stroke="#4A3728" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="5 4"/>
    <rect x="134" y="124" width="52" height="9" rx="4.5" fill="#8B5A2B"/>
    <rect x="134" y="183" width="52" height="9" rx="4.5" fill="#8B5A2B"/>
    <path d="M176 186 L182 200" stroke="#E53E3E" stroke-width="3" stroke-linecap="round"/>
    </g>
  `,
  "prop-palette": `
    <g>
    <path d="M140 152 C138 126 186 118 192 146 C196 166 180 170 172 164 C164 158 158 170 162 178 C166 190 142 186 140 152 Z" fill="#F6E0B5" stroke="#975A16" stroke-width="2.5"/>
    <circle cx="152" cy="142" r="5" fill="#E53E3E"/>
    <circle cx="166" cy="134" r="5" fill="#F6E05E"/>
    <circle cx="180" cy="140" r="5" fill="#38A169"/>
    <circle cx="184" cy="154" r="4.5" fill="#3182CE"/>
    <circle cx="150" cy="160" r="5" fill="#9F7AEA"/>
    <path d="M136 190 L184 114" stroke="#8B5A2B" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="187" cy="109" rx="4" ry="7" fill="#ED64A6" transform="rotate(32 187 109)"/>
    </g>
  `,
  "prop-balloon": `
    <g>
    <path d="M124 186 Q152 140 160 78" stroke="#A0AEC0" stroke-width="2" fill="none"/>
    <g class="anim-balloon">
    <path d="M156 78 L164 78 L160 72 Z" fill="#C53030"/>
    <ellipse cx="160" cy="48" rx="22" ry="27" fill="#FC8181" stroke="#C53030" stroke-width="2.5"/>
    <ellipse cx="152" cy="38" rx="5" ry="9" fill="#fff" opacity=".6" transform="rotate(20 152 38)"/>
    </g>
    </g>
  `,
};
