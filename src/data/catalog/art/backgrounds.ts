// 아이템 SVG 마크업 (svgContent). 좌표계는 catalog/items.ts 의 FRAME 참고.
// 처음 버전은 기존 React SVG 를 그대로 변환해 만들었습니다.

export const BACKGROUND_SVG: Record<string, string> = {
  "bg-room": `
    <g>
    <rect width="400" height="240" fill="#FFEBD6"/>
    <circle cx="15" cy="12" r="2.2" fill="#F9CFA6"/>
    <circle cx="45" cy="12" r="2.2" fill="#F9CFA6"/>
    <circle cx="75" cy="12" r="2.2" fill="#F9CFA6"/>
    <circle cx="105" cy="12" r="2.2" fill="#F9CFA6"/>
    <circle cx="135" cy="12" r="2.2" fill="#F9CFA6"/>
    <circle cx="165" cy="12" r="2.2" fill="#F9CFA6"/>
    <circle cx="195" cy="12" r="2.2" fill="#F9CFA6"/>
    <circle cx="225" cy="12" r="2.2" fill="#F9CFA6"/>
    <circle cx="255" cy="12" r="2.2" fill="#F9CFA6"/>
    <circle cx="285" cy="12" r="2.2" fill="#F9CFA6"/>
    <circle cx="315" cy="12" r="2.2" fill="#F9CFA6"/>
    <circle cx="345" cy="12" r="2.2" fill="#F9CFA6"/>
    <circle cx="375" cy="12" r="2.2" fill="#F9CFA6"/>
    <circle cx="405" cy="12" r="2.2" fill="#F9CFA6"/>
    <circle cx="30" cy="34" r="2.2" fill="#F9CFA6"/>
    <circle cx="60" cy="34" r="2.2" fill="#F9CFA6"/>
    <circle cx="90" cy="34" r="2.2" fill="#F9CFA6"/>
    <circle cx="120" cy="34" r="2.2" fill="#F9CFA6"/>
    <circle cx="150" cy="34" r="2.2" fill="#F9CFA6"/>
    <circle cx="180" cy="34" r="2.2" fill="#F9CFA6"/>
    <circle cx="210" cy="34" r="2.2" fill="#F9CFA6"/>
    <circle cx="240" cy="34" r="2.2" fill="#F9CFA6"/>
    <circle cx="270" cy="34" r="2.2" fill="#F9CFA6"/>
    <circle cx="300" cy="34" r="2.2" fill="#F9CFA6"/>
    <circle cx="330" cy="34" r="2.2" fill="#F9CFA6"/>
    <circle cx="360" cy="34" r="2.2" fill="#F9CFA6"/>
    <circle cx="390" cy="34" r="2.2" fill="#F9CFA6"/>
    <circle cx="420" cy="34" r="2.2" fill="#F9CFA6"/>
    <circle cx="15" cy="56" r="2.2" fill="#F9CFA6"/>
    <circle cx="45" cy="56" r="2.2" fill="#F9CFA6"/>
    <circle cx="75" cy="56" r="2.2" fill="#F9CFA6"/>
    <circle cx="105" cy="56" r="2.2" fill="#F9CFA6"/>
    <circle cx="135" cy="56" r="2.2" fill="#F9CFA6"/>
    <circle cx="165" cy="56" r="2.2" fill="#F9CFA6"/>
    <circle cx="195" cy="56" r="2.2" fill="#F9CFA6"/>
    <circle cx="225" cy="56" r="2.2" fill="#F9CFA6"/>
    <circle cx="255" cy="56" r="2.2" fill="#F9CFA6"/>
    <circle cx="285" cy="56" r="2.2" fill="#F9CFA6"/>
    <circle cx="315" cy="56" r="2.2" fill="#F9CFA6"/>
    <circle cx="345" cy="56" r="2.2" fill="#F9CFA6"/>
    <circle cx="375" cy="56" r="2.2" fill="#F9CFA6"/>
    <circle cx="405" cy="56" r="2.2" fill="#F9CFA6"/>
    <circle cx="30" cy="78" r="2.2" fill="#F9CFA6"/>
    <circle cx="60" cy="78" r="2.2" fill="#F9CFA6"/>
    <circle cx="90" cy="78" r="2.2" fill="#F9CFA6"/>
    <circle cx="120" cy="78" r="2.2" fill="#F9CFA6"/>
    <circle cx="150" cy="78" r="2.2" fill="#F9CFA6"/>
    <circle cx="180" cy="78" r="2.2" fill="#F9CFA6"/>
    <circle cx="210" cy="78" r="2.2" fill="#F9CFA6"/>
    <circle cx="240" cy="78" r="2.2" fill="#F9CFA6"/>
    <circle cx="270" cy="78" r="2.2" fill="#F9CFA6"/>
    <circle cx="300" cy="78" r="2.2" fill="#F9CFA6"/>
    <circle cx="330" cy="78" r="2.2" fill="#F9CFA6"/>
    <circle cx="360" cy="78" r="2.2" fill="#F9CFA6"/>
    <circle cx="390" cy="78" r="2.2" fill="#F9CFA6"/>
    <circle cx="420" cy="78" r="2.2" fill="#F9CFA6"/>
    <circle cx="15" cy="100" r="2.2" fill="#F9CFA6"/>
    <circle cx="45" cy="100" r="2.2" fill="#F9CFA6"/>
    <circle cx="75" cy="100" r="2.2" fill="#F9CFA6"/>
    <circle cx="105" cy="100" r="2.2" fill="#F9CFA6"/>
    <circle cx="135" cy="100" r="2.2" fill="#F9CFA6"/>
    <circle cx="165" cy="100" r="2.2" fill="#F9CFA6"/>
    <circle cx="195" cy="100" r="2.2" fill="#F9CFA6"/>
    <circle cx="225" cy="100" r="2.2" fill="#F9CFA6"/>
    <circle cx="255" cy="100" r="2.2" fill="#F9CFA6"/>
    <circle cx="285" cy="100" r="2.2" fill="#F9CFA6"/>
    <circle cx="315" cy="100" r="2.2" fill="#F9CFA6"/>
    <circle cx="345" cy="100" r="2.2" fill="#F9CFA6"/>
    <circle cx="375" cy="100" r="2.2" fill="#F9CFA6"/>
    <circle cx="405" cy="100" r="2.2" fill="#F9CFA6"/>
    <circle cx="30" cy="122" r="2.2" fill="#F9CFA6"/>
    <circle cx="60" cy="122" r="2.2" fill="#F9CFA6"/>
    <circle cx="90" cy="122" r="2.2" fill="#F9CFA6"/>
    <circle cx="120" cy="122" r="2.2" fill="#F9CFA6"/>
    <circle cx="150" cy="122" r="2.2" fill="#F9CFA6"/>
    <circle cx="180" cy="122" r="2.2" fill="#F9CFA6"/>
    <circle cx="210" cy="122" r="2.2" fill="#F9CFA6"/>
    <circle cx="240" cy="122" r="2.2" fill="#F9CFA6"/>
    <circle cx="270" cy="122" r="2.2" fill="#F9CFA6"/>
    <circle cx="300" cy="122" r="2.2" fill="#F9CFA6"/>
    <circle cx="330" cy="122" r="2.2" fill="#F9CFA6"/>
    <circle cx="360" cy="122" r="2.2" fill="#F9CFA6"/>
    <circle cx="390" cy="122" r="2.2" fill="#F9CFA6"/>
    <circle cx="420" cy="122" r="2.2" fill="#F9CFA6"/>
    <circle cx="15" cy="144" r="2.2" fill="#F9CFA6"/>
    <circle cx="45" cy="144" r="2.2" fill="#F9CFA6"/>
    <circle cx="75" cy="144" r="2.2" fill="#F9CFA6"/>
    <circle cx="105" cy="144" r="2.2" fill="#F9CFA6"/>
    <circle cx="135" cy="144" r="2.2" fill="#F9CFA6"/>
    <circle cx="165" cy="144" r="2.2" fill="#F9CFA6"/>
    <circle cx="195" cy="144" r="2.2" fill="#F9CFA6"/>
    <circle cx="225" cy="144" r="2.2" fill="#F9CFA6"/>
    <circle cx="255" cy="144" r="2.2" fill="#F9CFA6"/>
    <circle cx="285" cy="144" r="2.2" fill="#F9CFA6"/>
    <circle cx="315" cy="144" r="2.2" fill="#F9CFA6"/>
    <circle cx="345" cy="144" r="2.2" fill="#F9CFA6"/>
    <circle cx="375" cy="144" r="2.2" fill="#F9CFA6"/>
    <circle cx="405" cy="144" r="2.2" fill="#F9CFA6"/>
    <circle cx="30" cy="166" r="2.2" fill="#F9CFA6"/>
    <circle cx="60" cy="166" r="2.2" fill="#F9CFA6"/>
    <circle cx="90" cy="166" r="2.2" fill="#F9CFA6"/>
    <circle cx="120" cy="166" r="2.2" fill="#F9CFA6"/>
    <circle cx="150" cy="166" r="2.2" fill="#F9CFA6"/>
    <circle cx="180" cy="166" r="2.2" fill="#F9CFA6"/>
    <circle cx="210" cy="166" r="2.2" fill="#F9CFA6"/>
    <circle cx="240" cy="166" r="2.2" fill="#F9CFA6"/>
    <circle cx="270" cy="166" r="2.2" fill="#F9CFA6"/>
    <circle cx="300" cy="166" r="2.2" fill="#F9CFA6"/>
    <circle cx="330" cy="166" r="2.2" fill="#F9CFA6"/>
    <circle cx="360" cy="166" r="2.2" fill="#F9CFA6"/>
    <circle cx="390" cy="166" r="2.2" fill="#F9CFA6"/>
    <circle cx="420" cy="166" r="2.2" fill="#F9CFA6"/>
    <rect x="28" y="36" width="84" height="74" rx="6" fill="#BEE3F8" stroke="#A0673A" stroke-width="5"/>
    <path d="M70 38 V108 M30 73 H110" stroke="#A0673A" stroke-width="4"/>
    <ellipse cx="52" cy="58" rx="12" ry="6" fill="#fff"/>
    <ellipse cx="90" cy="88" rx="10" ry="5" fill="#fff" opacity=".8"/>
    <path d="M22 32 Q40 80 30 118 L22 118 Z M118 32 Q100 80 110 118 L118 118 Z" fill="#F687B3" opacity=".85"/>
    <rect x="292" y="58" width="84" height="128" rx="4" fill="#C98B54" stroke="#8B5A2B" stroke-width="3"/>
    <path d="M294 100 H374 M294 142 H374" stroke="#8B5A2B" stroke-width="3"/>
    <rect x="298" y="75" width="6" height="24" rx="1" fill="#319795"/>
    <rect x="305" y="70" width="7" height="29" rx="1" fill="#D69E2E"/>
    <rect x="313" y="72" width="10" height="27" rx="1" fill="#38A169"/>
    <rect x="324" y="66" width="7" height="33" rx="1" fill="#805AD5"/>
    <rect x="332" y="70" width="7" height="29" rx="1" fill="#805AD5"/>
    <rect x="340" y="67" width="5" height="32" rx="1" fill="#805AD5"/>
    <rect x="346" y="76" width="10" height="23" rx="1" fill="#DD6B20"/>
    <rect x="357" y="67" width="6" height="32" rx="1" fill="#3182CE"/>
    <rect x="364" y="73" width="9" height="26" rx="1" fill="#D69E2E"/>
    <rect x="298" y="113" width="7" height="28" rx="1" fill="#E53E3E"/>
    <rect x="306" y="114" width="6" height="27" rx="1" fill="#3182CE"/>
    <rect x="313" y="109" width="5" height="32" rx="1" fill="#3182CE"/>
    <rect x="319" y="116" width="7" height="25" rx="1" fill="#D53F8C"/>
    <rect x="327" y="119" width="8" height="22" rx="1" fill="#38A169"/>
    <rect x="336" y="111" width="6" height="30" rx="1" fill="#DD6B20"/>
    <rect x="343" y="114" width="8" height="27" rx="1" fill="#DD6B20"/>
    <rect x="352" y="108" width="5" height="33" rx="1" fill="#319795"/>
    <rect x="358" y="114" width="5" height="27" rx="1" fill="#319795"/>
    <rect x="364" y="114" width="6" height="27" rx="1" fill="#3182CE"/>
    <rect x="300" y="158" width="24" height="24" rx="4" fill="#68D391"/>
    <circle cx="352" cy="168" r="10" fill="#FBD38D"/>
    <rect y="182" width="400" height="58" fill="#E8B98A"/>
    <path d="M0 200 H400 M0 220 H400" stroke="#D9A574" stroke-width="2"/>
    <ellipse cx="200" cy="212" rx="120" ry="20" fill="#FBB6CE" opacity=".75"/>
    <ellipse cx="200" cy="212" rx="95" ry="14" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 5" opacity=".8"/>
    </g>
  `,
  "bg-forest": `
    <g>
    <defs>
    <linearGradient id="sky-forest" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9EDCFF"/>
    <stop offset="1" stop-color="#E9F8FF"/>
    </linearGradient>
    </defs>
    <rect width="400" height="240" fill="url(#sky-forest)"/>
    <circle cx="340" cy="42" r="24" fill="#FFE066"/>
    <circle cx="340" cy="42" r="34" fill="#FFE066" opacity=".3"/>
    <ellipse cx="90" cy="40" rx="28" ry="10" fill="#fff"/>
    <ellipse cx="110" cy="34" rx="18" ry="10" fill="#fff"/>
    <ellipse cx="80" cy="190" rx="200" ry="70" fill="#9AE6B4"/>
    <ellipse cx="340" cy="200" rx="180" ry="70" fill="#68D391"/>
    <g transform="translate(40 150) scale(1)">
    <rect x="-5" y="0" width="10" height="26" fill="#8B5A2B"/>
    <path d="M0 -60 L-28 -14 H28 Z M0 -40 L-32 6 H32 Z" fill="#38A169"/>
    </g>
    <g transform="translate(80 165) scale(0.8)">
    <rect x="-5" y="0" width="10" height="26" fill="#8B5A2B"/>
    <path d="M0 -60 L-28 -14 H28 Z M0 -40 L-32 6 H32 Z" fill="#2F855A"/>
    </g>
    <g transform="translate(330 150) scale(1.1)">
    <rect x="-5" y="0" width="10" height="26" fill="#8B5A2B"/>
    <path d="M0 -60 L-28 -14 H28 Z M0 -40 L-32 6 H32 Z" fill="#38A169"/>
    </g>
    <g transform="translate(372 168) scale(0.8)">
    <rect x="-5" y="0" width="10" height="26" fill="#8B5A2B"/>
    <path d="M0 -60 L-28 -14 H28 Z M0 -40 L-32 6 H32 Z" fill="#2F855A"/>
    </g>
    <rect y="196" width="400" height="44" fill="#68D391"/>
    <path d="M110 204 L290 204 L320 236 L80 236 Z" fill="#FC8181"/>
    <path d="M140 204 L125 236 M170 204 L165 236 M200 204 V236 M230 204 L235 236 M260 204 L275 236 M95 220 H305" stroke="#fff" stroke-width="3" opacity=".7"/>
    <g>
    <circle cx="30" cy="214" r="4" fill="#FAF089"/>
    <circle cx="30" cy="214" r="1.6" fill="#DD6B20"/>
    </g>
    <g>
    <circle cx="60" cy="224" r="4" fill="#F687B3"/>
    <circle cx="60" cy="224" r="1.6" fill="#DD6B20"/>
    </g>
    <g>
    <circle cx="350" cy="214" r="4" fill="#FAF089"/>
    <circle cx="350" cy="214" r="1.6" fill="#DD6B20"/>
    </g>
    <g>
    <circle cx="380" cy="224" r="4" fill="#F687B3"/>
    <circle cx="380" cy="224" r="1.6" fill="#DD6B20"/>
    </g>
    </g>
  `,
  "bg-library": `
    <g>
    <defs>
    <radialGradient id="lib-light" cx=".5" cy=".35" r=".6">
    <stop offset="0" stop-color="#FFF3C4" stop-opacity=".9"/>
    <stop offset="1" stop-color="#FFF3C4" stop-opacity="0"/>
    </radialGradient>
    </defs>
    <rect width="400" height="240" fill="#6B4226"/>
    <g>
    <rect x="6" y="16" width="8" height="32" rx="1" fill="#D69E2E"/>
    <rect x="15" y="24" width="5" height="24" rx="1" fill="#D53F8C"/>
    <rect x="21" y="23" width="6" height="25" rx="1" fill="#D53F8C"/>
    <rect x="28" y="19" width="7" height="29" rx="1" fill="#D53F8C"/>
    <rect x="36" y="20" width="10" height="28" rx="1" fill="#D69E2E"/>
    <rect x="47" y="21" width="7" height="27" rx="1" fill="#3182CE"/>
    <rect x="55" y="17" width="6" height="31" rx="1" fill="#E53E3E"/>
    <rect x="62" y="26" width="9" height="22" rx="1" fill="#D69E2E"/>
    <rect x="72" y="20" width="7" height="28" rx="1" fill="#3182CE"/>
    <rect x="80" y="18" width="8" height="30" rx="1" fill="#D69E2E"/>
    <rect x="89" y="26" width="10" height="22" rx="1" fill="#E53E3E"/>
    <rect x="100" y="16" width="7" height="32" rx="1" fill="#E53E3E"/>
    <rect x="108" y="19" width="9" height="29" rx="1" fill="#D53F8C"/>
    <rect x="118" y="17" width="7" height="31" rx="1" fill="#D53F8C"/>
    <rect x="126" y="18" width="8" height="30" rx="1" fill="#D69E2E"/>
    <rect x="135" y="17" width="10" height="31" rx="1" fill="#D53F8C"/>
    <rect x="146" y="21" width="8" height="27" rx="1" fill="#805AD5"/>
    <rect x="155" y="24" width="6" height="24" rx="1" fill="#3182CE"/>
    <rect x="162" y="22" width="6" height="26" rx="1" fill="#3182CE"/>
    <rect x="169" y="22" width="10" height="26" rx="1" fill="#DD6B20"/>
    <rect x="180" y="18" width="9" height="30" rx="1" fill="#319795"/>
    <rect x="190" y="18" width="5" height="30" rx="1" fill="#DD6B20"/>
    <rect x="196" y="17" width="7" height="31" rx="1" fill="#D69E2E"/>
    <rect x="204" y="21" width="5" height="27" rx="1" fill="#D53F8C"/>
    <rect x="210" y="26" width="8" height="22" rx="1" fill="#E53E3E"/>
    <rect x="219" y="15" width="6" height="33" rx="1" fill="#38A169"/>
    <rect x="226" y="18" width="9" height="30" rx="1" fill="#38A169"/>
    <rect x="236" y="19" width="5" height="29" rx="1" fill="#38A169"/>
    <rect x="242" y="25" width="10" height="23" rx="1" fill="#D53F8C"/>
    <rect x="253" y="19" width="9" height="29" rx="1" fill="#E53E3E"/>
    <rect x="263" y="19" width="10" height="29" rx="1" fill="#3182CE"/>
    <rect x="274" y="21" width="8" height="27" rx="1" fill="#805AD5"/>
    <rect x="283" y="20" width="8" height="28" rx="1" fill="#319795"/>
    <rect x="292" y="22" width="5" height="26" rx="1" fill="#805AD5"/>
    <rect x="298" y="23" width="8" height="25" rx="1" fill="#D69E2E"/>
    <rect x="307" y="18" width="7" height="30" rx="1" fill="#D69E2E"/>
    <rect x="315" y="25" width="5" height="23" rx="1" fill="#319795"/>
    <rect x="321" y="16" width="10" height="32" rx="1" fill="#D53F8C"/>
    <rect x="332" y="22" width="7" height="26" rx="1" fill="#D69E2E"/>
    <rect x="340" y="26" width="10" height="22" rx="1" fill="#D53F8C"/>
    <rect x="351" y="22" width="5" height="26" rx="1" fill="#805AD5"/>
    <rect x="357" y="18" width="10" height="30" rx="1" fill="#D69E2E"/>
    <rect x="368" y="20" width="5" height="28" rx="1" fill="#D69E2E"/>
    <rect x="374" y="25" width="5" height="23" rx="1" fill="#319795"/>
    <rect x="380" y="26" width="5" height="22" rx="1" fill="#3182CE"/>
    <rect x="386" y="18" width="9" height="30" rx="1" fill="#D53F8C"/>
    <rect x="0" y="48" width="400" height="7" fill="#4A2C17"/>
    </g>
    <g>
    <rect x="6" y="75" width="10" height="23" rx="1" fill="#D69E2E"/>
    <rect x="17" y="65" width="6" height="33" rx="1" fill="#E53E3E"/>
    <rect x="24" y="69" width="10" height="29" rx="1" fill="#D53F8C"/>
    <rect x="35" y="70" width="6" height="28" rx="1" fill="#319795"/>
    <rect x="42" y="76" width="9" height="22" rx="1" fill="#D53F8C"/>
    <rect x="52" y="69" width="10" height="29" rx="1" fill="#D53F8C"/>
    <rect x="63" y="68" width="5" height="30" rx="1" fill="#3182CE"/>
    <rect x="69" y="69" width="9" height="29" rx="1" fill="#DD6B20"/>
    <rect x="79" y="66" width="5" height="32" rx="1" fill="#38A169"/>
    <rect x="85" y="66" width="9" height="32" rx="1" fill="#38A169"/>
    <rect x="95" y="65" width="5" height="33" rx="1" fill="#805AD5"/>
    <rect x="101" y="69" width="7" height="29" rx="1" fill="#805AD5"/>
    <rect x="109" y="73" width="6" height="25" rx="1" fill="#805AD5"/>
    <rect x="116" y="73" width="5" height="25" rx="1" fill="#D69E2E"/>
    <rect x="122" y="75" width="6" height="23" rx="1" fill="#319795"/>
    <rect x="129" y="75" width="5" height="23" rx="1" fill="#D53F8C"/>
    <rect x="135" y="67" width="6" height="31" rx="1" fill="#38A169"/>
    <rect x="142" y="70" width="9" height="28" rx="1" fill="#D69E2E"/>
    <rect x="152" y="68" width="7" height="30" rx="1" fill="#D53F8C"/>
    <rect x="160" y="67" width="7" height="31" rx="1" fill="#D69E2E"/>
    <rect x="168" y="74" width="7" height="24" rx="1" fill="#D69E2E"/>
    <rect x="176" y="73" width="7" height="25" rx="1" fill="#E53E3E"/>
    <rect x="184" y="70" width="6" height="28" rx="1" fill="#DD6B20"/>
    <rect x="191" y="72" width="5" height="26" rx="1" fill="#319795"/>
    <rect x="197" y="75" width="7" height="23" rx="1" fill="#D53F8C"/>
    <rect x="205" y="73" width="9" height="25" rx="1" fill="#D69E2E"/>
    <rect x="215" y="74" width="7" height="24" rx="1" fill="#3182CE"/>
    <rect x="223" y="72" width="9" height="26" rx="1" fill="#D69E2E"/>
    <rect x="233" y="74" width="6" height="24" rx="1" fill="#D53F8C"/>
    <rect x="240" y="75" width="6" height="23" rx="1" fill="#38A169"/>
    <rect x="247" y="71" width="7" height="27" rx="1" fill="#D53F8C"/>
    <rect x="255" y="69" width="10" height="29" rx="1" fill="#E53E3E"/>
    <rect x="266" y="74" width="6" height="24" rx="1" fill="#D53F8C"/>
    <rect x="273" y="71" width="10" height="27" rx="1" fill="#38A169"/>
    <rect x="284" y="67" width="5" height="31" rx="1" fill="#D69E2E"/>
    <rect x="290" y="68" width="7" height="30" rx="1" fill="#319795"/>
    <rect x="298" y="69" width="6" height="29" rx="1" fill="#805AD5"/>
    <rect x="305" y="65" width="5" height="33" rx="1" fill="#D53F8C"/>
    <rect x="311" y="76" width="5" height="22" rx="1" fill="#E53E3E"/>
    <rect x="317" y="72" width="10" height="26" rx="1" fill="#3182CE"/>
    <rect x="328" y="73" width="10" height="25" rx="1" fill="#D53F8C"/>
    <rect x="339" y="73" width="7" height="25" rx="1" fill="#D69E2E"/>
    <rect x="347" y="67" width="5" height="31" rx="1" fill="#38A169"/>
    <rect x="353" y="75" width="5" height="23" rx="1" fill="#3182CE"/>
    <rect x="359" y="67" width="10" height="31" rx="1" fill="#E53E3E"/>
    <rect x="370" y="74" width="10" height="24" rx="1" fill="#3182CE"/>
    <rect x="381" y="68" width="8" height="30" rx="1" fill="#DD6B20"/>
    <rect x="0" y="98" width="400" height="7" fill="#4A2C17"/>
    </g>
    <g>
    <rect x="6" y="123" width="5" height="25" rx="1" fill="#D69E2E"/>
    <rect x="12" y="118" width="6" height="30" rx="1" fill="#38A169"/>
    <rect x="19" y="115" width="7" height="33" rx="1" fill="#D53F8C"/>
    <rect x="27" y="121" width="5" height="27" rx="1" fill="#319795"/>
    <rect x="33" y="119" width="9" height="29" rx="1" fill="#D69E2E"/>
    <rect x="43" y="116" width="7" height="32" rx="1" fill="#DD6B20"/>
    <rect x="51" y="119" width="10" height="29" rx="1" fill="#319795"/>
    <rect x="62" y="123" width="8" height="25" rx="1" fill="#DD6B20"/>
    <rect x="71" y="123" width="9" height="25" rx="1" fill="#DD6B20"/>
    <rect x="81" y="126" width="9" height="22" rx="1" fill="#38A169"/>
    <rect x="91" y="115" width="6" height="33" rx="1" fill="#D69E2E"/>
    <rect x="98" y="121" width="7" height="27" rx="1" fill="#DD6B20"/>
    <rect x="106" y="116" width="10" height="32" rx="1" fill="#3182CE"/>
    <rect x="117" y="117" width="10" height="31" rx="1" fill="#319795"/>
    <rect x="128" y="120" width="10" height="28" rx="1" fill="#38A169"/>
    <rect x="139" y="120" width="7" height="28" rx="1" fill="#D53F8C"/>
    <rect x="147" y="125" width="9" height="23" rx="1" fill="#DD6B20"/>
    <rect x="157" y="116" width="7" height="32" rx="1" fill="#DD6B20"/>
    <rect x="165" y="125" width="8" height="23" rx="1" fill="#DD6B20"/>
    <rect x="174" y="124" width="5" height="24" rx="1" fill="#3182CE"/>
    <rect x="180" y="118" width="5" height="30" rx="1" fill="#805AD5"/>
    <rect x="186" y="116" width="10" height="32" rx="1" fill="#E53E3E"/>
    <rect x="197" y="123" width="5" height="25" rx="1" fill="#E53E3E"/>
    <rect x="203" y="123" width="5" height="25" rx="1" fill="#E53E3E"/>
    <rect x="209" y="124" width="7" height="24" rx="1" fill="#805AD5"/>
    <rect x="217" y="120" width="5" height="28" rx="1" fill="#E53E3E"/>
    <rect x="223" y="117" width="5" height="31" rx="1" fill="#D53F8C"/>
    <rect x="229" y="124" width="6" height="24" rx="1" fill="#DD6B20"/>
    <rect x="236" y="122" width="7" height="26" rx="1" fill="#D53F8C"/>
    <rect x="244" y="120" width="10" height="28" rx="1" fill="#319795"/>
    <rect x="255" y="124" width="10" height="24" rx="1" fill="#E53E3E"/>
    <rect x="266" y="116" width="6" height="32" rx="1" fill="#38A169"/>
    <rect x="273" y="117" width="10" height="31" rx="1" fill="#D53F8C"/>
    <rect x="284" y="121" width="8" height="27" rx="1" fill="#D69E2E"/>
    <rect x="293" y="123" width="8" height="25" rx="1" fill="#38A169"/>
    <rect x="302" y="117" width="7" height="31" rx="1" fill="#805AD5"/>
    <rect x="310" y="124" width="7" height="24" rx="1" fill="#D69E2E"/>
    <rect x="318" y="126" width="5" height="22" rx="1" fill="#D53F8C"/>
    <rect x="324" y="118" width="9" height="30" rx="1" fill="#805AD5"/>
    <rect x="334" y="119" width="10" height="29" rx="1" fill="#D69E2E"/>
    <rect x="345" y="124" width="9" height="24" rx="1" fill="#E53E3E"/>
    <rect x="355" y="116" width="5" height="32" rx="1" fill="#D69E2E"/>
    <rect x="361" y="126" width="10" height="22" rx="1" fill="#3182CE"/>
    <rect x="372" y="125" width="10" height="23" rx="1" fill="#DD6B20"/>
    <rect x="383" y="120" width="8" height="28" rx="1" fill="#3182CE"/>
    <rect x="0" y="148" width="400" height="7" fill="#4A2C17"/>
    </g>
    <rect width="400" height="240" fill="url(#lib-light)"/>
    <path d="M170 150 V60 Q200 20 230 60 V150 Z" fill="#2C5282" stroke="#4A2C17" stroke-width="6"/>
    <circle cx="214" cy="62" r="7" fill="#FEFCBF"/>
    <circle cx="186" cy="90" r="1.5" fill="#fff"/>
    <circle cx="206" cy="110" r="1.5" fill="#fff"/>
    <rect y="186" width="400" height="54" fill="#9B2C2C"/>
    <path d="M0 192 H400" stroke="#F6E05E" stroke-width="3" opacity=".6"/>
    </g>
  `,
  "bg-space": `
    <g>
    <defs>
    <radialGradient id="space-g" cx=".5" cy=".4" r=".8">
    <stop offset="0" stop-color="#3B3F99"/>
    <stop offset="1" stop-color="#0B0D2B"/>
    </radialGradient>
    </defs>
    <rect width="400" height="240" fill="url(#space-g)"/>
    <circle cx="354.3535665294924" cy="155.34910836762688" r="2.134382716049383" fill="#fff" opacity="0.8619084362139918" class="anim-twinkle"/>
    <circle cx="224.77194787379972" cy="136.9974279835391" r="1.5535048010973935" fill="#fff" opacity="0.4323508230452675"/>
    <circle cx="281.1985596707819" cy="148.3576817558299" r="1.7364128943758574" fill="#fff" opacity="0.5929166666666668"/>
    <circle cx="296.4729080932785" cy="180.0471536351166" r="2.1892798353909466" fill="#fff" opacity="0.9361985596707819"/>
    <circle cx="73.06412894375858" cy="25.646090534979425" r="1.6479080932784638" fill="#fff" opacity="0.8992335390946502"/>
    <circle cx="65.29320987654322" cy="83.91992455418382" r="1.0999519890260632" fill="#fff" opacity="0.6968364197530864"/>
    <circle cx="268.2218792866941" cy="7.708161865569274" r="1.47380658436214" fill="#fff" opacity="0.8549331275720164"/>
    <circle cx="173.20816186556925" cy="139.47993827160494" r="0.7941632373113854" fill="#fff" opacity="0.9438940329218107" class="anim-twinkle"/>
    <circle cx="190.12860082304525" cy="33.5562414266118" r="2.0042318244170096" fill="#fff" opacity="0.5118672839506173"/>
    <circle cx="136.26714677640604" cy="144.99879972565157" r="1.0546296296296296" fill="#fff" opacity="0.41811213991769547"/>
    <circle cx="391.8707133058985" cy="35.165637860082306" r="1.6589368998628258" fill="#fff" opacity="0.9663323045267489"/>
    <circle cx="122.37139917695474" cy="123.93329903978052" r="0.7159190672153635" fill="#fff" opacity="0.43800925925925926"/>
    <circle cx="167.27537722908093" cy="148.58573388203018" r="1.9984156378600821" fill="#fff" opacity="0.625735596707819"/>
    <circle cx="195.7184499314129" cy="29.36985596707819" r="2.1088957475994516" fill="#fff" opacity="0.7665483539094651"/>
    <circle cx="128.68827160493828" cy="101.71776406035664" r="1.5016803840877915" fill="#fff" opacity="0.8752623456790124" class="anim-twinkle"/>
    <circle cx="227.91323731138547" cy="145.13563100137173" r="2.1718312757201645" fill="#fff" opacity="0.6778034979423868"/>
    <circle cx="251.41803840877915" cy="58.75925925925925" r="1.6107064471879289" fill="#fff" opacity="0.7445421810699588"/>
    <circle cx="75.74588477366255" cy="93.57630315500687" r="0.6281824417009602" fill="#fff" opacity="0.4236265432098766"/>
    <circle cx="184.8473936899863" cy="71.31515775034293" r="1.0415432098765431" fill="#fff" opacity="0.9743158436213992"/>
    <circle cx="25.636145404663925" cy="60.00051440329218" r="1.2310356652949246" fill="#fff" opacity="0.7003137860082305"/>
    <circle cx="230.21090534979422" cy="36.17558299039781" r="0.7620919067215364" fill="#fff" opacity="0.6831018518518519"/>
    <circle cx="304.74451303155007" cy="53.79098079561042" r="1.274218106995885" fill="#fff" opacity="0.7152726337448561" class="anim-twinkle"/>
    <circle cx="185.03943758573388" cy="159.7602880658436" r="2.036550068587106" fill="#fff" opacity="0.4338631687242799"/>
    <circle cx="58.75" cy="56.18227023319616" r="1.3700754458161866" fill="#fff" opacity="0.8536882716049383"/>
    <circle cx="54.271262002743484" cy="29.229766803840878" r="0.7365226337448559" fill="#fff" opacity="0.9006738683127572"/>
    <circle cx="196.29458161865568" cy="104.70524691358025" r="1.8939163237311387" fill="#fff" opacity="0.945190329218107"/>
    <circle cx="228.0298353909465" cy="90.26303155006859" r="1.9187997256515774" fill="#fff" opacity="0.7353858024691358"/>
    <circle cx="100.0943072702332" cy="124.29818244170096" r="2.0951234567901236" fill="#fff" opacity="0.7305195473251029"/>
    <circle cx="326.068244170096" cy="21.502057613168724" r="1.8698010973936898" fill="#fff" opacity="0.834295267489712" class="anim-twinkle"/>
    <circle cx="204.7170781893004" cy="75.08453360768176" r="1.8749314128943761" fill="#fff" opacity="0.7281944444444444"/>
    <circle cx="308.88031550068587" cy="85.66289437585733" r="1.616687242798354" fill="#fff" opacity="0.6048096707818931"/>
    <circle cx="41.02709190672154" cy="36.81738683127572" r="1.4308710562414266" fill="#fff" opacity="0.5011779835390947"/>
    <circle cx="255.4783950617284" cy="137.3134430727023" r="0.7051371742112482" fill="#fff" opacity="0.6321141975308642"/>
    <circle cx="147.29595336076818" cy="39.99056927297668" r="1.967880658436214" fill="#fff" opacity="0.9235442386831276"/>
    <circle cx="7.8377914951989025" cy="87.3179012345679" r="1.6437928669410153" fill="#fff" opacity="0.9458384773662551"/>
    <circle cx="246.9804526748971" cy="23.61642661179698" r="1.0760836762688615" fill="#fff" opacity="0.8471450617283951" class="anim-twinkle"/>
    <circle cx="282.0078875171468" cy="113.94787379972566" r="1.0153703703703703" fill="#fff" opacity="0.8867232510288066"/>
    <circle cx="93.16700960219478" cy="109.67026748971193" r="1.975233196159122" fill="#fff" opacity="0.7682767489711935"/>
    <circle cx="45.88991769547325" cy="50.66015089163237" r="0.854437585733882" fill="#fff" opacity="0.5732870370370371"/>
    <circle cx="179.68278463648835" cy="54.20147462277092" r="1.4258230452674898" fill="#fff" opacity="0.89434670781893"/>
    <circle cx="163.68141289437585" cy="40.541152263374485" r="1.8918587105624143" fill="#fff" opacity="0.9684927983539094"/>
    <circle cx="318.87345679012344" cy="155.11128257887518" r="1.1068655692729767" fill="#fff" opacity="0.8105401234567902"/>
    <circle cx="106.98731138545953" cy="177.41803840877915" r="1.0659053497942388" fill="#fff" opacity="0.746414609053498" class="anim-twinkle"/>
    <circle cx="86.04766803840877" cy="6.597222222222222" r="0.8603360768175583" fill="#fff" opacity="0.7464866255144034"/>
    <circle cx="132.5977366255144" cy="83.63648834019205" r="1.300034293552812" fill="#fff" opacity="0.7589043209876543"/>
    <circle cx="330.588134430727" cy="40.26423182441701" r="1.002283950617284" fill="#fff" opacity="0.8429269547325102"/>
    <circle cx="126.93244170096023" cy="134.5051440329218" r="1.5473319615912209" fill="#fff" opacity="0.5022582304526749"/>
    <circle cx="153.72942386831278" cy="152.90243484224965" r="0.9006104252400549" fill="#fff" opacity="0.8183796296296297"/>
    <circle cx="317.15192043895746" cy="149.40672153635117" r="0.7016255144032921" fill="#fff" opacity="0.9838837448559671"/>
    <circle cx="153.00240054869684" cy="170.93158436213992" r="1.8195130315500685" fill="#fff" opacity="0.6358076131687243" class="anim-twinkle"/>
    <circle cx="248.9351851851852" cy="109.57578875171468" r="0.9752606310013717" fill="#fff" opacity="0.788966049382716"/>
    <circle cx="333.3453360768176" cy="61.512174211248286" r="1.23059670781893" fill="#fff" opacity="0.9692849794238683"/>
    <circle cx="30.92421124828532" cy="52.5432098765432" r="1.1435459533607681" fill="#fff" opacity="0.9471347736625514"/>
    <circle cx="284.88168724279836" cy="80.32321673525378" r="0.9906515775034294" fill="#fff" opacity="0.47066358024691357"/>
    <circle cx="245.83504801097394" cy="93.24725651577504" r="2.0558641975308642" fill="#fff" opacity="0.599130658436214"/>
    <circle cx="27.364540466392317" cy="96.00668724279835" r="2.186097393689986" fill="#fff" opacity="0.6362397119341564"/>
    <circle cx="128.23559670781893" cy="1.8113854595336076" r="2.0134499314128944" fill="#fff" opacity="0.8634722222222222" class="anim-twinkle"/>
    <circle cx="321.28772290809326" cy="181.27863511659808" r="1.0440946502057613" fill="#fff" opacity="0.8734207818930041"/>
    <circle cx="8.9900548696845" cy="47.98868312757201" r="1.2138340192043895" fill="#fff" opacity="0.7031224279835391"/>
    <circle cx="45.66358024691358" cy="0.7069615912208504" r="1.9103223593964338" fill="#fff" opacity="0.567391975308642"/>
    <circle cx="26.370027434842246" cy="72.27297668038409" r="0.8619547325102881" fill="#fff" opacity="0.9921553497942387"/>
    <circle cx="242.46742112482855" cy="35.15586419753087" r="0.8934224965706448" fill="#fff" opacity="0.9477829218106996"/>
    <circle cx="303.832304526749" cy="13.676611796982167" r="1.7479355281207134" fill="#fff" opacity="0.5824228395061729"/>
    <circle cx="27.74862825788752" cy="82.89694787379972" r="0.9761111111111112" fill="#fff" opacity="0.7553343621399178" class="anim-twinkle"/>
    <circle cx="194.4633058984911" cy="184.17489711934155" r="0.6915294924554184" fill="#fff" opacity="0.5702211934156378"/>
    <circle cx="369.40843621399176" cy="167.38700274348423" r="0.9929561042524006" fill="#fff" opacity="0.7085648148148149"/>
    <circle cx="192.09019204389574" cy="149.81721536351165" r="0.853230452674897" fill="#fff" opacity="0.5629578189300412"/>
    <circle cx="131.64437585733882" cy="51.712448559670776" r="1.6748216735253774" fill="#fff" opacity="0.570437242798354"/>
    <circle cx="109.05864197530863" cy="18.50480109739369" r="0.7120507544581618" fill="#fff" opacity="0.7458179012345679"/>
    <circle cx="386.0613854595336" cy="19.70044581618656" r="1.5599794238683127" fill="#fff" opacity="0.8150257201646091"/>
    <circle cx="330" cy="62" r="28" fill="#F6AD55"/>
    <path d="M306 54 Q330 46 354 56" stroke="#DD6B20" stroke-width="4" fill="none" opacity=".7"/>
    <ellipse cx="330" cy="64" rx="48" ry="11" fill="none" stroke="#FBD38D" stroke-width="4" transform="rotate(-15 330 64)"/>
    <circle cx="60" cy="50" r="20" fill="#FEFCBF"/>
    <circle cx="70" cy="44" r="18" fill="#22255F"/>
    <polygon points="130.0,23.0 131.9,27.5 136.7,27.8 133.0,31.0 134.1,35.7 130.0,33.1 125.9,35.7 127.0,31.0 123.3,27.8 128.1,27.5" fill="#FAF089" class="anim-twinkle"/>
    <polygon points="270.0,115.0 271.3,118.2 274.8,118.5 272.1,120.7 272.9,124.0 270.0,122.3 267.1,124.0 267.9,120.7 265.2,118.5 268.7,118.2" fill="#FAF089" class="anim-twinkle"/>
    <ellipse cx="200" cy="250" rx="260" ry="62" fill="#A0AEC0"/>
    <ellipse cx="90" cy="212" rx="18" ry="5" fill="#718096"/>
    <ellipse cx="320" cy="222" rx="24" ry="6" fill="#718096"/>
    <ellipse cx="250" cy="200" rx="10" ry="3" fill="#718096"/>
    </g>
  `,
  "bg-castle": `
    <g>
    <defs>
    <linearGradient id="sky-castle" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FBB6CE"/>
    <stop offset=".6" stop-color="#FEEBC8"/>
    </linearGradient>
    </defs>
    <rect width="400" height="240" fill="url(#sky-castle)"/>
    <circle cx="70" cy="120" r="30" fill="#FBD38D" opacity=".9"/>
    <ellipse cx="300" cy="200" rx="200" ry="70" fill="#9AE6B4"/>
    <ellipse cx="60" cy="210" rx="160" ry="50" fill="#68D391"/>
    <g transform="translate(250 60)">
    <rect x="20" y="50" width="100" height="80" fill="#CBD5E0" stroke="#718096" stroke-width="3"/>
    <rect x="20" y="42" width="12" height="10" fill="#CBD5E0" stroke="#718096" stroke-width="2"/>
    <rect x="40" y="42" width="12" height="10" fill="#CBD5E0" stroke="#718096" stroke-width="2"/>
    <rect x="60" y="42" width="12" height="10" fill="#CBD5E0" stroke="#718096" stroke-width="2"/>
    <rect x="80" y="42" width="12" height="10" fill="#CBD5E0" stroke="#718096" stroke-width="2"/>
    <rect x="100" y="42" width="12" height="10" fill="#CBD5E0" stroke="#718096" stroke-width="2"/>
    <rect x="0" y="30" width="30" height="100" fill="#E2E8F0" stroke="#718096" stroke-width="3"/>
    <rect x="110" y="30" width="30" height="100" fill="#E2E8F0" stroke="#718096" stroke-width="3"/>
    <path d="M-4 32 L15 -6 L34 32 Z M106 32 L125 -6 L144 32 Z" fill="#E53E3E" stroke="#9B2C2C" stroke-width="2"/>
    <path d="M15 -6 V-24 L30 -18 L15 -12 M125 -6 V-24 L140 -18 L125 -12" stroke="#4A5568" stroke-width="2" fill="#F6E05E"/>
    <path d="M55 130 V100 Q70 84 85 100 V130 Z" fill="#8B5A2B"/>
    <rect x="10" y="60" width="10" height="16" rx="5" fill="#4A5568"/>
    <rect x="120" y="60" width="10" height="16" rx="5" fill="#4A5568"/>
    </g>
    <path d="M320 190 Q300 215 270 240" stroke="#F6E05E" stroke-width="14" fill="none" opacity=".7"/>
    <ellipse cx="150" cy="40" rx="26" ry="8" fill="#fff" opacity=".8"/>
    </g>
  `,
};
