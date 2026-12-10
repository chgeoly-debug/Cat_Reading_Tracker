// 아이템 SVG 마크업 (svgContent). 좌표계는 catalog/items.ts 의 FRAME 참고.
// 처음 버전은 기존 React SVG 를 그대로 변환해 만들었습니다.

export const FACE_SVG: Record<string, string> = {
  "face-round-glasses": `
    <g>
    <path d="M65 86 L46 82 M135 86 L154 82" stroke="#4A3728" stroke-width="3" stroke-linecap="round"/>
    <circle cx="78" cy="88" r="14" fill="#E6F6FF" fill-opacity=".35" stroke="#4A3728" stroke-width="3.5"/>
    <circle cx="122" cy="88" r="14" fill="#E6F6FF" fill-opacity=".35" stroke="#4A3728" stroke-width="3.5"/>
    <path d="M92 87 Q100 80 108 87" stroke="#4A3728" stroke-width="3" fill="none"/>
    </g>
  `,
  "face-goggles": `
    <g>
    <rect x="44" y="82" width="112" height="11" rx="5" fill="#4A5568"/>
    <circle cx="78" cy="88" r="16" fill="#9EE6FF" fill-opacity=".55" stroke="#F6C343" stroke-width="5"/>
    <circle cx="122" cy="88" r="16" fill="#9EE6FF" fill-opacity=".55" stroke="#F6C343" stroke-width="5"/>
    <rect x="93" y="84" width="14" height="7" rx="3" fill="#F6C343"/>
    <path d="M70 80 Q74 76 80 77 M114 80 Q118 76 124 77" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </g>
  `,
  "face-heart-glasses": `
    <g>
    <path d="M62 86 L46 82 M138 86 L154 82" stroke="#B8235A" stroke-width="3" stroke-linecap="round"/>
    <path d="M 78 100.6 C 54.9 85.9, 65.4 70.15, 78 81.7 C 90.6 70.15, 101.1 85.9, 78 100.6 Z" fill="#FF4D8D" fill-opacity=".9" stroke="#B8235A" stroke-width="2.5"/>
    <path d="M 122 100.6 C 98.9 85.9, 109.4 70.15, 122 81.7 C 134.6 70.15, 145.1 85.9, 122 100.6 Z" fill="#FF4D8D" fill-opacity=".9" stroke="#B8235A" stroke-width="2.5"/>
    <path d="M92 84 Q100 79 108 84" stroke="#B8235A" stroke-width="3" fill="none"/>
    <path d="M70 82 L74 80 M114 82 L118 80" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
    </g>
  `,
};
