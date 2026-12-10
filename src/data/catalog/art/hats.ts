// 아이템 SVG 마크업 (svgContent). 좌표계는 catalog/items.ts 의 FRAME 참고.
// 처음 버전은 기존 React SVG 를 그대로 변환해 만들었습니다.

export const HAT_SVG: Record<string, string> = {
  "hat-grad": `
    <g>
    <path d="M70 40 V56 Q100 68 130 56 V40 Z" fill="#2D3748" stroke="#1A202C" stroke-width="2"/>
    <polygon points="100,20 154,36 100,52 46,36" fill="#2D3748" stroke="#1A202C" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="100" cy="36" r="3" fill="#F6C343"/>
    <path d="M100 36 L144 42 L146 62" stroke="#F6C343" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M141 62 L146 74 L151 62 Z" fill="#F6C343"/>
    </g>
  `,
  "hat-astronaut": `
    <g>
    <ellipse cx="100" cy="146" rx="42" ry="9" fill="#CBD5E0" stroke="#718096" stroke-width="2.5"/>
    <circle cx="100" cy="86" r="64" fill="#BEE3F8" fill-opacity=".22" stroke="#E2E8F0" stroke-width="6"/>
    <circle cx="100" cy="86" r="64" fill="none" stroke="#A0AEC0" stroke-width="1.5"/>
    <path d="M56 60 Q66 36 92 30" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/>
    <circle cx="48" cy="84" r="5" fill="#F56565"/>
    <circle cx="152" cy="84" r="5" fill="#48BB78"/>
    </g>
  `,
  "hat-flower": `
    <g>
    <path d="M54 64 Q100 28 146 64" stroke="#48BB78" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g>
    <circle cx="65" cy="58" r="4.5" fill="#FBB6CE" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="61.545084971874736" cy="62.75528258147577" r="4.5" fill="#FBB6CE" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="55.954915028125264" cy="60.93892626146236" r="4.5" fill="#FBB6CE" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="55.954915028125264" cy="55.06107373853764" r="4.5" fill="#FBB6CE" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="61.545084971874736" cy="53.24471741852423" r="4.5" fill="#FBB6CE" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="60" cy="58" r="3" fill="#F6AD55"/>
    </g>
    <g>
    <circle cx="80" cy="47" r="4.5" fill="#FEFCBF" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="76.54508497187474" cy="51.75528258147577" r="4.5" fill="#FEFCBF" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="70.95491502812527" cy="49.93892626146236" r="4.5" fill="#FEFCBF" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="70.95491502812526" cy="44.06107373853764" r="4.5" fill="#FEFCBF" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="76.54508497187473" cy="42.24471741852423" r="4.5" fill="#FEFCBF" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="75" cy="47" r="3" fill="#F6AD55"/>
    </g>
    <g>
    <circle cx="97" cy="41" r="4.5" fill="#D6BCFA" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="93.54508497187474" cy="45.75528258147577" r="4.5" fill="#D6BCFA" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="87.95491502812527" cy="43.93892626146236" r="4.5" fill="#D6BCFA" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="87.95491502812526" cy="38.06107373853764" r="4.5" fill="#D6BCFA" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="93.54508497187473" cy="36.24471741852423" r="4.5" fill="#D6BCFA" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="92" cy="41" r="3" fill="#F6AD55"/>
    </g>
    <g>
    <circle cx="113" cy="41" r="4.5" fill="#FBB6CE" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="109.54508497187474" cy="45.75528258147577" r="4.5" fill="#FBB6CE" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="103.95491502812527" cy="43.93892626146236" r="4.5" fill="#FBB6CE" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="103.95491502812526" cy="38.06107373853764" r="4.5" fill="#FBB6CE" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="109.54508497187473" cy="36.24471741852423" r="4.5" fill="#FBB6CE" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="108" cy="41" r="3" fill="#F6AD55"/>
    </g>
    <g>
    <circle cx="130" cy="47" r="4.5" fill="#FEFCBF" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="126.54508497187474" cy="51.75528258147577" r="4.5" fill="#FEFCBF" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="120.95491502812527" cy="49.93892626146236" r="4.5" fill="#FEFCBF" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="120.95491502812526" cy="44.06107373853764" r="4.5" fill="#FEFCBF" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="126.54508497187473" cy="42.24471741852423" r="4.5" fill="#FEFCBF" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="125" cy="47" r="3" fill="#F6AD55"/>
    </g>
    <g>
    <circle cx="145" cy="58" r="4.5" fill="#D6BCFA" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="141.54508497187473" cy="62.75528258147577" r="4.5" fill="#D6BCFA" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="135.95491502812527" cy="60.93892626146236" r="4.5" fill="#D6BCFA" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="135.95491502812527" cy="55.06107373853764" r="4.5" fill="#D6BCFA" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="141.54508497187473" cy="53.24471741852423" r="4.5" fill="#D6BCFA" stroke="#ED64A6" stroke-width=".8"/>
    <circle cx="140" cy="58" r="3" fill="#F6AD55"/>
    </g>
    <ellipse cx="84" cy="46" rx="5" ry="2.5" fill="#68D391" transform="rotate(-30 84 46)"/>
    <ellipse cx="116" cy="46" rx="5" ry="2.5" fill="#68D391" transform="rotate(30 116 46)"/>
    </g>
  `,
  "hat-crown": `
    <g>
    <path d="M64 52 L68 16 L84 34 L100 8 L116 34 L132 16 L136 52 Z" fill="#F6C343" stroke="#B7791F" stroke-width="3" stroke-linejoin="round"/>
    <rect x="63" y="44" width="74" height="11" rx="3" fill="#ECC94B" stroke="#B7791F" stroke-width="2"/>
    <circle cx="82" cy="49.5" r="4" fill="#E53E3E"/>
    <circle cx="100" cy="49.5" r="4.5" fill="#3182CE"/>
    <circle cx="118" cy="49.5" r="4" fill="#38A169"/>
    <circle cx="68" cy="16" r="3.5" fill="#F56565"/>
    <circle cx="100" cy="8" r="4" fill="#F56565"/>
    <circle cx="132" cy="16" r="3.5" fill="#F56565"/>
    </g>
  `,
  "hat-beret": `
    <g transform="rotate(-10 96 44)">
    <rect x="92" y="22" width="7" height="10" rx="3" fill="#9B2C2C"/>
    <ellipse cx="96" cy="44" rx="48" ry="16" fill="#E53E3E" stroke="#9B2C2C" stroke-width="3"/>
    <path d="M60 40 Q96 30 132 40" stroke="#FC8181" stroke-width="3" fill="none" stroke-linecap="round"/>
    </g>
  `,
  "hat-party": `
    <g transform="rotate(8 100 50)">
    <path d="M100 0 L76 52 Q100 60 124 52 Z" fill="#9F7AEA" stroke="#553C9A" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M90 22 L110 22 M84 36 L116 36" stroke="#F6E05E" stroke-width="4" stroke-linecap="round"/>
    <circle cx="100" cy="46" r="3.5" fill="#F687B3"/>
    <circle cx="100" cy="-2" r="7" fill="#F6E05E" stroke="#D69E2E" stroke-width="1.5"/>
    </g>
  `,
};
