// ─────────────────────────────────────────────
// 캐릭터 SVG 레이어 (좌표계 0 0 200 200, 바닥선 y≈192) · 2D 카툰 스티커 스타일
//  back      : 꼬리·몸통 등 의상보다 뒤에 그려질 부분
//  front     : 머리 등 의상보다 앞에 그려질 부분
//  faceIdle  : 평소 표정 (눈은 class="anim-blink" 그룹 → 가끔 깜빡임)
//  faceBlink : 눈 감은 표정
//  faceHappy : 쓰다듬었을 때 표정
// 2등신 비율: 큰 머리 + 작고 동그란 몸. 외곽선은 TOKENS.outline (#2D2A3E, 3px, 둥근 끝)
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

/** 동그랗고 반짝이는 큰 눈 한 쌍 */
function sparkleEyes(lx: number, rx: number, cy: number, w: number, h: number) {
  const eye = (cx: number) => `
      <ellipse cx="${cx}" cy="${cy}" rx="${w}" ry="${h}" fill="${INK}"/>
      <ellipse cx="${cx}" cy="${cy + h * 0.45}" rx="${w * 0.62}" ry="${h * 0.32}" fill="#5B5480"/>
      <circle cx="${cx + w * 0.32}" cy="${cy - h * 0.36}" r="${w * 0.42}" fill="#fff"/>
      <circle cx="${cx - w * 0.38}" cy="${cy + h * 0.34}" r="${w * 0.2}" fill="#fff"/>`;
  return `<g class="anim-blink">${eye(lx)}${eye(rx)}</g>`;
}
/** 감은 눈 (살짝 웃는 곡선) */
const closedEyes = (lx: number, rx: number, cy: number, w: number) =>
  `<path d="M${lx - w} ${cy} Q${lx} ${cy + w * 0.7} ${lx + w} ${cy} M${rx - w} ${cy} Q${rx} ${cy + w * 0.7} ${rx + w} ${cy}" ${line(4)}/>`;
/** 웃는 눈 ^ ^ */
const happyEyes = (lx: number, rx: number, cy: number, w: number) =>
  `<path d="M${lx - w} ${cy + 2} Q${lx} ${cy - w * 1.1} ${lx + w} ${cy + 2} M${rx - w} ${cy + 2} Q${rx} ${cy - w * 1.1} ${rx + w} ${cy + 2}" ${line(4.5)}/>`;
/** 핑크색 발그레 볼터치 */
const cheeks = (lx: number, rx: number, cy: number, r = 9, opacity = 0.75) =>
  `<ellipse cx="${lx}" cy="${cy}" rx="${r}" ry="${r * 0.6}" fill="${P.blush}" opacity="${opacity}"/>
   <ellipse cx="${rx}" cy="${cy}" rx="${r}" ry="${r * 0.6}" fill="${P.blush}" opacity="${opacity}"/>
   <path d="M${lx - 4} ${cy - 1} l2 2 M${lx + 1} ${cy - 1} l2 2 M${rx - 4} ${cy - 1} l2 2 M${rx + 1} ${cy - 1} l2 2" ${line(1.4, "#fff")} opacity=".8"/>`;
/** 고양이 입 ω */
const catMouth = (x: number, y: number) => `<path d="M${x} ${y} Q${x} ${y + 7} ${x - 7} ${y + 6} M${x} ${y} Q${x} ${y + 7} ${x + 7} ${y + 6}" ${line(2.5)}/>`;
/** 활짝 웃는 입 */
const openMouth = (x: number, y: number, w = 8) =>
  `<path d="M${x - w} ${y} Q${x} ${y + w * 1.6} ${x + w} ${y} Z" fill="#FF5A6E" ${SD}/><path d="M${x - w * 0.45} ${y + w * 0.75} Q${x} ${y + w * 0.4} ${x + w * 0.45} ${y + w * 0.75}" ${line(2, "#FFB3C1")}/>`;

// ── 치즈냥 모모 (묘인족) ─────────────────────────
// 자연스러운 치즈 태비 아기 고양이: 이마의 줄무늬, 흰 주둥이·가슴, 방울 달린 하늘색 리본 칼라
const M = { fur: "#FFB347", stripe: "#F2801F", light: "#FFF8EC", pink: "#FF9EB5", ribbon: "#7CCBFF", ribbonDark: "#3FA9F5", bell: "#FFD43B" };

export const MOMO_ART = {
  back: `
    <g class="anim-tail" style="transform-origin:134px 176px">
      <path d="M134 176 C 180 178, 192 132, 170 108" stroke="${INK}" stroke-width="20" stroke-linecap="round" fill="none"/>
      <path d="M134 176 C 180 178, 192 132, 170 108" stroke="${M.fur}" stroke-width="14" stroke-linecap="round" fill="none"/>
      <path d="M181 150 L170 146 M184 132 L173 131 M177 116 L168 120" ${line(4.5, M.stripe)}/>
    </g>
    <g class="anim-breathe" style="transform-origin:100px 192px">
      <path d="M60 166 Q58 120 100 118 Q142 120 140 166 Q140 192 100 192 Q60 192 60 166 Z" fill="${M.fur}" ${S}/>
      <path d="M80 132 Q100 126 120 132 Q124 170 100 178 Q76 170 80 132 Z" fill="${M.light}"/>
      <path d="M63 152 H72 M62 164 H71 M137 152 H128 M138 164 H129" ${line(4.5, M.stripe)}/>
      <ellipse cx="80" cy="187" rx="14" ry="9" fill="${M.light}" ${S}/>
      <ellipse cx="120" cy="187" rx="14" ry="9" fill="${M.light}" ${S}/>
      <path d="M75 184 V189 M85 184 V189 M115 184 V189 M125 184 V189" ${line(2)}/>
      <ellipse cx="80" cy="190" rx="4" ry="2" fill="${M.pink}"/><ellipse cx="120" cy="190" rx="4" ry="2" fill="${M.pink}"/>
      <path d="M68 128 Q100 142 132 128 L133 138 Q100 153 67 138 Z" fill="${M.ribbon}" ${S}/>
      <path d="M72 133 Q100 146 128 133" ${line(2, "#fff")} opacity=".7"/>
      <path d="M100 140 Q86 128 80 134 Q78 146 100 141 Z M100 140 Q114 128 120 134 Q122 146 100 141 Z" fill="${M.ribbon}" ${S}/>
      <path d="M100 141 L92 154 M100 141 L108 154" ${line(5, M.ribbonDark)}/>
      <circle cx="100" cy="140" r="5" fill="${M.ribbonDark}" ${SD}/>
      <circle cx="100" cy="155" r="6.5" fill="${M.bell}" ${SD}/>
      <path d="M95 155 H105" ${line(1.8)}/><circle cx="100" cy="158" r="1.4" fill="${INK}"/>
      <circle cx="98" cy="152" r="1.6" fill="#fff"/>
    </g>`,
  front: `
    <path d="M52 78 Q48 44 58 28 Q80 38 96 54 Z" fill="${M.fur}" ${S}/>
    <path d="M60 64 Q59 46 63 39 Q76 46 84 55 Z" fill="${M.pink}"/>
    <path d="M148 78 Q152 44 142 28 Q120 38 104 54 Z" fill="${M.fur}" ${S}/>
    <path d="M140 64 Q141 46 137 39 Q124 46 116 55 Z" fill="${M.pink}"/>
    <path d="M100 44 Q150 44 154 88 Q156 112 138 124 Q122 134 100 134 Q78 134 62 124 Q44 112 46 88 Q50 44 100 44 Z" fill="${M.fur}" ${S}/>
    <path d="M88 48 Q90 58 92 62 M100 46 V60 M112 48 Q110 58 108 62" ${line(4.5, M.stripe)}/>
    <path d="M48 90 H57 M49 101 H58 M152 90 H143 M151 101 H142" ${line(4, M.stripe)}/>
    <path d="M76 106 Q86 96 100 99 Q114 96 124 106 Q126 126 100 128 Q74 126 76 106 Z" fill="${M.light}"/>
    <path d="M94 101 Q100 98 106 101 Q104 107 100 108 Q96 107 94 101 Z" fill="#FF8FA3" ${SD}/>
    <path d="M76 110 L52 106 M76 116 L52 120 M124 110 L148 106 M124 116 L148 120" ${line(1.8)} opacity=".7"/>`,
  faceIdle: `
    ${sparkleEyes(78, 122, 88, 10, 12)}
    ${cheeks(62, 138, 108)}
    ${catMouth(100, 108)}`,
  faceBlink: `
    ${closedEyes(78, 122, 90, 10)}
    ${cheeks(62, 138, 108)}
    ${catMouth(100, 108)}`,
  faceHappy: `
    ${happyEyes(78, 122, 90, 10)}
    ${cheeks(62, 138, 108, 10, 0.95)}
    ${openMouth(100, 109)}`,
};

// ── 부엉이 부박사 (과학) ──────────────────────────
// 머리와 몸이 하나인 동글동글 체형: 머리 위 y≈64, 눈 78/122,100, 가슴 y≈140
const OWL = { body: "#D99A5E", wing: "#B8743F", belly: "#FFF1DC", ring: "#FFFFFF", beak: "#FFB627", tuft: "#A8673A", feather: "#E8B27E" };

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
const DRAGON = { skin: "#6FDC9C", light: "#C9F7DE", belly: "#FFE98A", belt: "#F5CF4D", horn: "#FFF8EC", wing: "#C3A6FF", spike: "#FF8FB8" };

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
const TORI = { fur: "#FF7F3F", dark: "#7A3E22", white: "#FFF8EC", ring: "#FFC46B" };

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
const LUMI = { body: "#D7C4FF", edge: "#A67CFF", gold: "#FFD43B", glow: "#FFF3A8" };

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
