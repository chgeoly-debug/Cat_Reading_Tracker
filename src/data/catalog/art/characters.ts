// ─────────────────────────────────────────────
// 캐릭터 SVG 레이어 (좌표계 0 0 200 200, 바닥선 y≈192) · 클래식 스타일 (처음 버전의 그림체)
//  back      : 꼬리·몸통 등 의상보다 뒤에 그려질 부분
//  front     : 머리 등 의상보다 앞에 그려질 부분
//  faceIdle  : 평소 표정 (눈은 class="anim-blink" 그룹 → 가끔 깜빡임)
//  faceBlink : 눈 감은 표정
//  faceHappy : 쓰다듬었을 때 표정
// 2등신 비율: 큰 머리 + 작고 동그란 몸. 외곽선은 TOKENS.outline (#5C3A21, 3px, 둥근 끝)
// 기준 캐릭터(모모)의 부위 위치: 머리 위 y≈45, 눈 78/122,88, 목 y≈135, 오른발 120,188
//  → 착용 아이템이 이 위치에 맞춰 그려져 있으니 머리·눈·목 위치는 옮기지 마세요.
// ─────────────────────────────────────────────

import { INK, TOKENS } from "../tokens";

const W = TOKENS.outline.main;
const D = TOKENS.outline.detail;
const P = TOKENS.palette;

/** 둥근 외곽선 */
const S = `stroke="${INK}" stroke-width="${W}" stroke-linecap="round" stroke-linejoin="round"`;
const SD = `stroke="${INK}" stroke-width="${D}" stroke-linecap="round" stroke-linejoin="round"`;
const line = (w: number, color: string = INK) => `stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;

/** 처음 버전 스타일의 눈: 짙은 갈색 타원 + 흰 하이라이트 하나 */
const EYE = "#3B2414";
function sparkleEyes(lx: number, rx: number, cy: number, w: number, h: number) {
  const ew = w * 0.7;
  const eh = h * 0.78;
  const eye = (cx: number) => `
      <ellipse cx="${cx}" cy="${cy}" rx="${ew}" ry="${eh}" fill="${EYE}"/>
      <circle cx="${cx + ew * 0.36}" cy="${cy - eh * 0.39}" r="${ew * 0.37}" fill="#fff"/>`;
  return `<g class="anim-blink">${eye(lx)}${eye(rx)}</g>`;
}
/** 감은 눈 (살짝 웃는 곡선) */
const closedEyes = (lx: number, rx: number, cy: number, w: number) =>
  `<path d="M${lx - w * 0.8} ${cy} Q${lx} ${cy + w * 0.6} ${lx + w * 0.8} ${cy} M${rx - w * 0.8} ${cy} Q${rx} ${cy + w * 0.6} ${rx + w * 0.8} ${cy}" ${line(3.5, EYE)}/>`;
/** 웃는 눈 ^ ^ */
const happyEyes = (lx: number, rx: number, cy: number, w: number) =>
  `<path d="M${lx - w * 0.8} ${cy + 2} Q${lx} ${cy - w} ${lx + w * 0.8} ${cy + 2} M${rx - w * 0.8} ${cy + 2} Q${rx} ${cy - w} ${rx + w * 0.8} ${cy + 2}" ${line(3.5, EYE)}/>`;
/** 핑크색 볼터치 (평소엔 옅게, 기쁠 땐 진하게) */
const cheeks = (lx: number, rx: number, cy: number, r = 9, opacity = 0.5) =>
  `<ellipse cx="${lx}" cy="${cy}" rx="${r}" ry="${r * 0.6}" fill="${P.blush}" opacity="${opacity > 0.8 ? 0.85 : 0.5}"/>
   <ellipse cx="${rx}" cy="${cy}" rx="${r}" ry="${r * 0.6}" fill="${P.blush}" opacity="${opacity > 0.8 ? 0.85 : 0.5}"/>`;
/** 고양이 입 ω */
const catMouth = (x: number, y: number) => `<path d="M${x} ${y} Q${x} ${y + 7} ${x - 7} ${y + 6} M${x} ${y} Q${x} ${y + 7} ${x + 7} ${y + 6}" ${line(2)}/>`;
/** 활짝 웃는 입 */
const openMouth = (x: number, y: number, w = 8) => `<path d="M${x - w} ${y} Q${x} ${y + w * 1.6} ${x + w} ${y} Z" fill="#E05A6E" ${SD}/>`;

// ── 치즈냥 모모 (묘인족) ─────────────────────────
// 처음 버전의 치즈 태비 고양이 그대로: 주황 털, 이마·볼 줄무늬, 크림색 주둥이·배
const M = { fur: "#F7A65A", stripe: "#E08A3C", light: "#FFE7C7", pink: "#FF9EAA" };
const MOMO_FACE_BASE = (happy: boolean) => `
    <ellipse cx="64" cy="104" rx="9" ry="5.5" fill="${M.pink}" opacity="${happy ? 0.85 : 0.5}"/>
    <ellipse cx="136" cy="104" rx="9" ry="5.5" fill="${M.pink}" opacity="${happy ? 0.85 : 0.5}"/>
    <path d="M95 99 L105 99 L100 105 Z" fill="#F27C8E" stroke="${INK}" stroke-width="1"/>
    ${happy
      ? `<path d="M92 107 Q100 120 108 107 Z" fill="#E05A6E" stroke="${INK}" stroke-width="2"/>`
      : `<path d="M100 105 Q100 112 93 111 M100 105 Q100 112 107 111" ${line(2)}/>`}
    <path d="M74 104 L48 100 M74 109 L48 113 M126 104 L152 100 M126 109 L152 113" ${line(1.5)} opacity=".7"/>`;

export const MOMO_ART = {
  back: `
    <ellipse cx="100" cy="196" rx="58" ry="6" fill="#000" opacity=".12"/>
    <g class="anim-tail" style="transform-origin:138px 174px">
      <path d="M138 174 C 186 172, 192 122, 168 108" stroke="${INK}" stroke-width="17" fill="none"/>
      <path d="M138 174 C 186 172, 192 122, 168 108" stroke="${M.fur}" stroke-width="11" fill="none"/>
      <path d="M181 146 L171 141 M185 128 L174 126" ${line(4, M.stripe)}/>
    </g>
    <g class="anim-breathe" style="transform-origin:100px 192px">
      <ellipse cx="100" cy="152" rx="46" ry="40" fill="${M.fur}" ${S}/>
      <ellipse cx="100" cy="160" rx="26" ry="26" fill="${M.light}"/>
      <ellipse cx="80" cy="188" rx="13" ry="8" fill="${M.fur}" ${S}/>
      <ellipse cx="120" cy="188" rx="13" ry="8" fill="${M.fur}" ${S}/>
      <path d="M76 186 V191 M84 186 V191 M116 186 V191 M124 186 V191" ${line(1.5)}/>
    </g>`,
  front: `
    <path d="M54 72 L58 26 L92 50 Z" fill="${M.fur}" ${S}/>
    <path d="M61 61 L63 39 L81 51 Z" fill="${M.pink}"/>
    <path d="M146 72 L142 26 L108 50 Z" fill="${M.fur}" ${S}/>
    <path d="M139 61 L137 39 L119 51 Z" fill="${M.pink}"/>
    <ellipse cx="100" cy="88" rx="54" ry="43" fill="${M.fur}" ${S}/>
    <path d="M100 47 V60 M88 49 L91 59 M112 49 L109 59" ${line(4, M.stripe)}/>
    <path d="M47 84 H56 M48 94 H57 M153 84 H144 M152 94 H143" ${line(3.5, M.stripe)}/>
    <ellipse cx="100" cy="106" rx="21" ry="13" fill="${M.light}"/>`,
  faceIdle: `
    <g class="anim-blink">
      <ellipse cx="78" cy="88" rx="7" ry="9" fill="${EYE}"/>
      <ellipse cx="122" cy="88" rx="7" ry="9" fill="${EYE}"/>
      <circle cx="80.5" cy="84.5" r="2.6" fill="#fff"/>
      <circle cx="124.5" cy="84.5" r="2.6" fill="#fff"/>
    </g>${MOMO_FACE_BASE(false)}`,
  faceBlink: `
    <path d="M71 89 Q78 94 85 89 M115 89 Q122 94 129 89" ${line(3.5, EYE)}/>${MOMO_FACE_BASE(false)}`,
  faceHappy: `
    <path d="M70 90 Q78 80 86 90 M114 90 Q122 80 130 90" ${line(3.5, EYE)}/>${MOMO_FACE_BASE(true)}`,
};

// ── 부엉이 부박사 (과학) ──────────────────────────
// 머리와 몸이 하나인 동글동글 체형: 머리 위 y≈64, 눈 78/122,100, 가슴 y≈140
const OWL = { body: "#C98B54", wing: "#A0673A", belly: "#FFF3D6", ring: "#FFFFFF", beak: "#F6AD55", tuft: "#8B5A2B", feather: "#E8B98A" };

export const OWL_ART = {
  back: `
    <ellipse cx="100" cy="196" rx="52" ry="6" fill="${INK}" opacity=".12"/>
    <g class="anim-breathe" style="transform-origin:100px 192px">
      <path d="M62 70 Q56 48 64 36 Q80 48 88 62 Z" fill="${OWL.tuft}" ${S}/>
      <path d="M138 70 Q144 48 136 36 Q120 48 112 62 Z" fill="${OWL.tuft}" ${S}/>
      <ellipse cx="100" cy="128" rx="57" ry="64" fill="${OWL.body}" ${S}/>
      <path d="M58 92 Q100 64 142 92" ${line(3, OWL.feather)} opacity=".8"/>
      <ellipse cx="100" cy="158" rx="33" ry="30" fill="${OWL.belly}"/>
      <path d="M86 146 Q90 151 94 146 M106 146 Q110 151 114 146 M80 160 Q84 165 88 160 M96 160 Q100 165 104 160 M112 160 Q116 165 120 160 M88 174 Q92 179 96 174 M104 174 Q108 179 112 174" ${line(2.2, OWL.feather)}/>
      <path d="M78 190 l4 -6 l4 6 l4 -6 l4 6 M106 190 l4 -6 l4 6 l4 -6 l4 6" fill="${OWL.beak}" ${SD}/>
    </g>
    <g class="anim-tail" style="transform-origin:150px 120px">
      <path d="M150 110 Q172 140 154 178 Q138 150 145 116 Z" fill="${OWL.wing}" ${S}/>
    </g>
    <path d="M50 110 Q28 140 46 178 Q62 150 55 116 Z" fill="${OWL.wing}" ${S}/>`,
  front: `
    <circle cx="78" cy="100" r="21" fill="${OWL.ring}" ${S}/>
    <circle cx="122" cy="100" r="21" fill="${OWL.ring}" ${S}/>
    <path d="M66 74 Q78 68 90 76 M110 76 Q122 68 134 74" ${line(4, OWL.tuft)}/>
    <path d="M93 114 Q100 110 107 114 Q104 124 100 128 Q96 124 93 114 Z" fill="${OWL.beak}" ${S}/>`,
  faceIdle: `
    ${sparkleEyes(78, 122, 101, 11, 12)}
    ${cheeks(56, 144, 122, 8)}`,
  faceBlink: `
    ${closedEyes(78, 122, 102, 11)}
    ${cheeks(56, 144, 122, 8)}`,
  faceHappy: `
    ${happyEyes(78, 122, 103, 11)}
    ${cheeks(56, 144, 122, 9, 0.95)}`,
};

// ── 아기용 코코 (문학) ───────────────────────────
// 머리가 조금 작고 위에 있음: 머리 위 y≈46, 눈 80/120,84, 목 y≈126
const DRAGON = { skin: "#68D391", light: "#C6F6D5", belly: "#FAF089", belt: "#ECC94B", horn: "#FFF5D6", wing: "#B794F4", spike: "#F687B3" };

export const DRAGON_ART = {
  back: `
    <ellipse cx="100" cy="196" rx="54" ry="6" fill="${INK}" opacity=".12"/>
    <g class="anim-tail" style="transform-origin:136px 176px">
      <path d="M136 176 C 176 180, 190 150, 182 128" stroke="${INK}" stroke-width="20" stroke-linecap="round" fill="none"/>
      <path d="M136 176 C 176 180, 190 150, 182 128" stroke="${DRAGON.skin}" stroke-width="14" stroke-linecap="round" fill="none"/>
      <path d="M176 124 Q186 110 192 116 Q192 128 184 134 Z" fill="${DRAGON.spike}" ${SD}/>
    </g>
    <g class="anim-wing" style="transform-origin:66px 128px">
      <path d="M66 128 Q36 94 24 118 Q38 122 34 136 Q50 132 54 146 Z" fill="${DRAGON.wing}" ${S}/>
    </g>
    <g class="anim-wing" style="transform-origin:134px 128px;animation-delay:.15s">
      <path d="M134 128 Q164 94 176 118 Q162 122 166 136 Q150 132 146 146 Z" fill="${DRAGON.wing}" ${S}/>
    </g>
    <g class="anim-breathe" style="transform-origin:100px 192px">
      <ellipse cx="100" cy="154" rx="44" ry="38" fill="${DRAGON.skin}" ${S}/>
      <ellipse cx="100" cy="162" rx="26" ry="25" fill="${DRAGON.belly}"/>
      <path d="M80 152 Q100 156 120 152 M78 164 Q100 168 122 164 M82 176 Q100 180 118 176" ${line(2.2, DRAGON.belt)}/>
      <ellipse cx="80" cy="188" rx="14" ry="8" fill="${DRAGON.skin}" ${S}/>
      <ellipse cx="120" cy="188" rx="14" ry="8" fill="${DRAGON.skin}" ${S}/>
      <path d="M74 186 V190 M80 185 V190 M86 186 V190 M114 186 V190 M120 185 V190 M126 186 V190" ${line(2)}/>
    </g>`,
  front: `
    <path d="M74 56 Q62 40 64 24 Q82 32 90 48 Z" fill="${DRAGON.horn}" ${S}/>
    <path d="M126 56 Q138 40 136 24 Q118 32 110 48 Z" fill="${DRAGON.horn}" ${S}/>
    <path d="M90 48 Q100 28 110 48 Z" fill="${DRAGON.spike}" ${S}/>
    <ellipse cx="100" cy="84" rx="51" ry="41" fill="${DRAGON.skin}" ${S}/>
    <ellipse cx="100" cy="106" rx="24" ry="14" fill="${DRAGON.light}"/>
    <circle cx="93" cy="101" r="2" fill="${INK}"/>
    <circle cx="107" cy="101" r="2" fill="${INK}"/>`,
  faceIdle: `
    ${sparkleEyes(80, 120, 84, 10, 12)}
    ${cheeks(64, 136, 102, 8)}
    <path d="M93 112 Q100 117 107 112" ${line(2.5)}/>
    <path d="M102 113.5 L104 118 L106.5 112.5" fill="#fff" ${line(1.4)}/>`,
  faceBlink: `
    ${closedEyes(80, 120, 86, 10)}
    ${cheeks(64, 136, 102, 8)}
    <path d="M93 112 Q100 117 107 112" ${line(2.5)}/>`,
  faceHappy: `
    ${happyEyes(80, 120, 87, 10)}
    ${cheeks(64, 136, 102, 9, 0.95)}
    ${openMouth(100, 111, 7.5)}`,
};

// ── 레서판다 토리 (수인족 · 역사/예술) ────────────────
// 머리 위 y≈48, 눈 78/122,92, 목 y≈136 (모모와 거의 같은 체형)
const TORI = { fur: "#ED8936", dark: "#7B341E", white: "#FFF5E6", ring: "#FBD38D" };

export const TORI_ART = {
  back: `
    <g class="anim-tail" style="transform-origin:134px 176px">
      <path d="M134 176 C 186 182, 196 132, 172 104" stroke="${INK}" stroke-width="27" stroke-linecap="round" fill="none"/>
      <path d="M134 176 C 186 182, 196 132, 172 104" stroke="${TORI.fur}" stroke-width="21" stroke-linecap="round" fill="none"/>
      <path d="M160 170 L163 184 M180 156 L192 161 M186 134 L198 132 M180 114 L190 108" ${line(7, TORI.ring)}/>
    </g>
    <g class="anim-breathe" style="transform-origin:100px 192px">
      <path d="M60 166 Q58 120 100 118 Q142 120 140 166 Q140 192 100 192 Q60 192 60 166 Z" fill="${TORI.fur}" ${S}/>
      <path d="M80 140 Q100 132 120 140 Q124 178 100 182 Q76 178 80 140 Z" fill="${TORI.dark}"/>
      <ellipse cx="80" cy="187" rx="14" ry="9" fill="${TORI.dark}" ${S}/>
      <ellipse cx="120" cy="187" rx="14" ry="9" fill="${TORI.dark}" ${S}/>
    </g>`,
  front: `
    <circle cx="58" cy="56" r="18" fill="${TORI.fur}" ${S}/>
    <circle cx="58" cy="57" r="9.5" fill="${TORI.dark}"/>
    <path d="M44 48 Q50 38 62 40" ${line(4, TORI.white)}/>
    <circle cx="142" cy="56" r="18" fill="${TORI.fur}" ${S}/>
    <circle cx="142" cy="57" r="9.5" fill="${TORI.dark}"/>
    <path d="M156 48 Q150 38 138 40" ${line(4, TORI.white)}/>
    <path d="M100 48 Q148 48 154 88 Q158 116 138 126 Q122 136 100 136 Q78 136 62 126 Q42 116 46 88 Q52 48 100 48 Z" fill="${TORI.fur}" ${S}/>
    <path d="M62 76 Q72 68 84 74 M116 74 Q128 68 138 76" ${line(5, TORI.white)}/>
    <path d="M49 100 Q60 92 74 102 Q72 120 56 118 Z M151 100 Q140 92 126 102 Q128 120 144 118 Z" fill="${TORI.white}"/>
    <path d="M80 106 Q100 96 120 106 Q122 126 100 128 Q78 126 80 106 Z" fill="${TORI.white}"/>
    <path d="M70 98 Q74 106 80 110 M130 98 Q126 106 120 110" ${line(4.5, TORI.dark)}/>
    <path d="M93 106 Q100 102 107 106 Q105 112 100 113 Q95 112 93 106 Z" fill="${INK}"/>
    <circle cx="97.5" cy="105.5" r="1.6" fill="#fff"/>`,
  faceIdle: `
    ${sparkleEyes(78, 122, 91, 9.5, 11)}
    ${cheeks(62, 138, 112, 8)}
    ${catMouth(100, 113)}`,
  faceBlink: `
    ${closedEyes(78, 122, 93, 9.5)}
    ${cheeks(62, 138, 112, 8)}
    ${catMouth(100, 113)}`,
  faceHappy: `
    ${happyEyes(78, 122, 94, 9.5)}
    ${cheeks(62, 138, 112, 9, 0.95)}
    ${openMouth(100, 115, 7)}`,
};

// ── 책갈피 정령 루미 (정령족 · 히든) ──────────────────
// 떠 있는 책갈피 몸: 위쪽 y≈52, 눈 86/114,96, 가슴 y≈140
const LUMI = { body: "#D6BCFA", edge: "#9F7AEA", gold: "#F6E05E", glow: "#FEFCBF" };

export const LUMI_ART = {
  back: `
    <defs><radialGradient id="lumi-glow"><stop offset=".35" stop-color="${LUMI.glow}" stop-opacity=".9"/><stop offset="1" stop-color="${LUMI.glow}" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="100" cy="118" rx="66" ry="74" fill="url(#lumi-glow)" class="anim-glow"/>
    <g class="anim-float">
      <path d="M100 52 Q96 34 104 24 M104 24 Q112 30 106 40" ${line(4, LUMI.gold)}/>
      <circle cx="104" cy="22" r="6" fill="${LUMI.gold}" ${SD}/>
      <path d="M62 60 Q62 50 72 50 H128 Q138 50 138 60 V178 Q138 184 132 181 L100 162 L68 181 Q62 184 62 178 Z" fill="${LUMI.body}" ${S}/>
      <path d="M72 62 H128 M72 68 H128" ${line(2.2, LUMI.edge)}/>
      <path d="M78 138 H122 M84 148 H116" ${line(2.6, LUMI.edge)}/>
      <path d="M100 116 Q102 124 110 126 Q102 128 100 136 Q98 128 90 126 Q98 124 100 116 Z" fill="${LUMI.gold}" ${SD}/>
    </g>`,
  front: `
    <g class="anim-float">
      <path d="M60 106 Q44 112 46 126 M140 106 Q156 112 154 126" ${line(5.5, LUMI.edge)}/>
      <circle cx="46" cy="128" r="6" fill="${LUMI.body}" ${SD}/>
      <circle cx="154" cy="128" r="6" fill="${LUMI.body}" ${SD}/>
    </g>`,
  faceIdle: `
    <g class="anim-float">
      ${sparkleEyes(86, 114, 95, 8, 10)}
      ${cheeks(74, 126, 110, 7)}
      <path d="M95 109 Q100 113 105 109" ${line(2.5)}/>
    </g>`,
  faceBlink: `
    <g class="anim-float">
      ${closedEyes(86, 114, 97, 8)}
      ${cheeks(74, 126, 110, 7)}
      <path d="M95 109 Q100 113 105 109" ${line(2.5)}/>
    </g>`,
  faceHappy: `
    <g class="anim-float">
      ${happyEyes(86, 114, 98, 8)}
      ${cheeks(74, 126, 110, 8, 0.95)}
      ${openMouth(100, 108, 6)}
      <path d="M60 70 Q62 76 68 78 Q62 80 60 86 Q58 80 52 78 Q58 76 60 70 Z M142 66 Q144 71 149 72 Q144 74 142 79 Q140 74 135 72 Q140 71 142 66 Z" fill="${LUMI.gold}" ${SD}/>
    </g>`,
};
