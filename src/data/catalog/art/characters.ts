// ─────────────────────────────────────────────
// 캐릭터 SVG 레이어 (좌표계 0 0 200 200, 바닥선 y≈192)
//  back      : 꼬리·몸통 등 의상보다 뒤에 그려질 부분
//  front     : 머리 등 의상보다 앞에 그려질 부분
//  faceIdle  : 평소 표정 (눈 깜빡임 포함)
//  faceHappy : 쓰다듬었을 때 표정
// 기준 캐릭터(모모)의 부위 위치: 머리 위 y≈45, 눈 78/122,88, 목 y≈135, 오른발 120,188
// ─────────────────────────────────────────────

import { TOKENS } from "../tokens";

const O = TOKENS.outline.color;
const W = TOKENS.outline.main;
const D = TOKENS.outline.detail;
const P = TOKENS.palette;

// ── 치즈냥 모모 ────────────────────────────────
const M = { fur: P.apricot, stripe: "#E08A3C", light: "#FFE7C7", pink: P.pink };

export const MOMO_ART = {
  back: `
    <ellipse cx="100" cy="196" rx="58" ry="6" fill="#000" opacity=".12"/>
    <g class="anim-tail" style="transform-origin:138px 174px">
      <path d="M138 174 C 186 172, 192 122, 168 108" stroke="${O}" stroke-width="17" fill="none"/>
      <path d="M138 174 C 186 172, 192 122, 168 108" stroke="${M.fur}" stroke-width="11" fill="none"/>
      <path d="M181 146 L171 141 M185 128 L174 126" stroke="${M.stripe}" stroke-width="4"/>
    </g>
    <g class="anim-breathe" style="transform-origin:100px 192px">
      <ellipse cx="100" cy="152" rx="46" ry="40" fill="${M.fur}" stroke="${O}" stroke-width="${W}"/>
      <ellipse cx="100" cy="160" rx="26" ry="26" fill="${M.light}"/>
      <ellipse cx="80" cy="188" rx="13" ry="8" fill="${M.fur}" stroke="${O}" stroke-width="${W}"/>
      <ellipse cx="120" cy="188" rx="13" ry="8" fill="${M.fur}" stroke="${O}" stroke-width="${W}"/>
      <path d="M76 186 V191 M84 186 V191 M116 186 V191 M124 186 V191" stroke="${O}" stroke-width="${D}"/>
    </g>`,
  front: `
    <path d="M54 72 L58 26 L92 50 Z" fill="${M.fur}" stroke="${O}" stroke-width="${W}"/>
    <path d="M61 61 L63 39 L81 51 Z" fill="${M.pink}"/>
    <path d="M146 72 L142 26 L108 50 Z" fill="${M.fur}" stroke="${O}" stroke-width="${W}"/>
    <path d="M139 61 L137 39 L119 51 Z" fill="${M.pink}"/>
    <ellipse cx="100" cy="88" rx="54" ry="43" fill="${M.fur}" stroke="${O}" stroke-width="${W}"/>
    <path d="M100 47 V60 M88 49 L91 59 M112 49 L109 59" stroke="${M.stripe}" stroke-width="4"/>
    <path d="M47 84 H56 M48 94 H57 M153 84 H144 M152 94 H143" stroke="${M.stripe}" stroke-width="3.5"/>
    <ellipse cx="100" cy="106" rx="21" ry="13" fill="${M.light}"/>
    <path d="M95 99 L105 99 L100 105 Z" fill="#F27C8E" stroke="${O}" stroke-width="1"/>
    <path d="M74 104 L48 100 M74 109 L48 113 M126 104 L152 100 M126 109 L152 113" stroke="${O}" stroke-width="${D}" opacity=".7"/>`,
  faceIdle: `
    <g class="anim-blink">
      <ellipse cx="78" cy="88" rx="7" ry="9" fill="${P.ink}"/>
      <ellipse cx="122" cy="88" rx="7" ry="9" fill="${P.ink}"/>
      <circle cx="80.5" cy="84.5" r="2.6" fill="#fff"/>
      <circle cx="124.5" cy="84.5" r="2.6" fill="#fff"/>
    </g>
    <ellipse cx="64" cy="104" rx="9" ry="5.5" fill="${M.pink}" opacity=".5"/>
    <ellipse cx="136" cy="104" rx="9" ry="5.5" fill="${M.pink}" opacity=".5"/>
    <path d="M100 105 Q100 112 93 111 M100 105 Q100 112 107 111" stroke="${O}" stroke-width="2" fill="none"/>`,
  faceHappy: `
    <path d="M70 90 Q78 80 86 90 M114 90 Q122 80 130 90" stroke="${P.ink}" stroke-width="3.5" fill="none"/>
    <ellipse cx="64" cy="104" rx="9" ry="5.5" fill="${M.pink}" opacity=".85"/>
    <ellipse cx="136" cy="104" rx="9" ry="5.5" fill="${M.pink}" opacity=".85"/>
    <path d="M92 107 Q100 120 108 107 Z" fill="#E05A6E" stroke="${O}" stroke-width="2"/>`,
};

// ── 부엉이 부박사 (과학) ──────────────────────────
// 머리와 몸이 하나인 둥근 체형: 머리 위 y≈64, 눈 78/122,100, 가슴 y≈140
const OWL = { body: P.cocoa, wing: "#9C7C60", belly: "#F3E3CF", ring: "#FFF8EC", beak: "#F6B04E", tuft: "#8A6A50" };

export const OWL_ART = {
  back: `
    <ellipse cx="100" cy="196" rx="54" ry="6" fill="#000" opacity=".12"/>
    <g class="anim-breathe" style="transform-origin:100px 192px">
      <path d="M62 66 L66 40 L86 60 Z" fill="${OWL.tuft}" stroke="${O}" stroke-width="${W}"/>
      <path d="M138 66 L134 40 L114 60 Z" fill="${OWL.tuft}" stroke="${O}" stroke-width="${W}"/>
      <ellipse cx="100" cy="128" rx="56" ry="64" fill="${OWL.body}" stroke="${O}" stroke-width="${W}"/>
      <ellipse cx="100" cy="158" rx="32" ry="30" fill="${OWL.belly}"/>
      <path d="M86 146 Q90 151 94 146 M106 146 Q110 151 114 146 M80 160 Q84 165 88 160 M96 160 Q100 165 104 160 M112 160 Q116 165 120 160 M88 174 Q92 179 96 174 M104 174 Q108 179 112 174" stroke="${OWL.wing}" stroke-width="2" fill="none"/>
      <ellipse cx="86" cy="191" rx="10" ry="5" fill="${OWL.beak}" stroke="${O}" stroke-width="2"/>
      <ellipse cx="114" cy="191" rx="10" ry="5" fill="${OWL.beak}" stroke="${O}" stroke-width="2"/>
    </g>
    <g class="anim-tail" style="transform-origin:150px 120px">
      <path d="M150 112 Q166 140 152 176 Q140 150 146 118 Z" fill="${OWL.wing}" stroke="${O}" stroke-width="${W}"/>
    </g>
    <path d="M50 112 Q34 140 48 176 Q60 150 54 118 Z" fill="${OWL.wing}" stroke="${O}" stroke-width="${W}"/>`,
  front: `
    <circle cx="78" cy="100" r="19" fill="${OWL.ring}" stroke="${O}" stroke-width="2"/>
    <circle cx="122" cy="100" r="19" fill="${OWL.ring}" stroke="${O}" stroke-width="2"/>
    <path d="M70 76 Q78 72 88 78 M112 78 Q122 72 130 76" stroke="${OWL.tuft}" stroke-width="3" fill="none"/>
    <path d="M94 114 L106 114 L100 126 Z" fill="${OWL.beak}" stroke="${O}" stroke-width="2"/>`,
  faceIdle: `
    <g class="anim-blink">
      <circle cx="78" cy="100" r="9" fill="${P.ink}"/>
      <circle cx="122" cy="100" r="9" fill="${P.ink}"/>
      <circle cx="81" cy="96" r="3" fill="#fff"/>
      <circle cx="125" cy="96" r="3" fill="#fff"/>
    </g>
    <ellipse cx="58" cy="118" rx="8" ry="5" fill="${P.blush}" opacity=".55"/>
    <ellipse cx="142" cy="118" rx="8" ry="5" fill="${P.blush}" opacity=".55"/>`,
  faceHappy: `
    <path d="M68 103 Q78 91 88 103 M112 103 Q122 91 132 103" stroke="${P.ink}" stroke-width="4" fill="none"/>
    <ellipse cx="58" cy="118" rx="8" ry="5" fill="${P.blush}" opacity=".9"/>
    <ellipse cx="142" cy="118" rx="8" ry="5" fill="${P.blush}" opacity=".9"/>`,
};

// ── 아기용 코코 (문학) ───────────────────────────
// 머리가 조금 작고 위에 있음: 머리 위 y≈46, 눈 80/120,84, 목 y≈126
const DRAGON = { skin: P.sage, light: P.mint, belly: P.butter, horn: P.cream, wing: P.lilac, spike: "#F7B2C4" };

export const DRAGON_ART = {
  back: `
    <ellipse cx="100" cy="196" rx="56" ry="6" fill="#000" opacity=".12"/>
    <g class="anim-tail" style="transform-origin:136px 176px">
      <path d="M136 176 C 176 180, 190 150, 182 128" stroke="${O}" stroke-width="18" fill="none"/>
      <path d="M136 176 C 176 180, 190 150, 182 128" stroke="${DRAGON.skin}" stroke-width="12" fill="none"/>
      <path d="M176 122 L190 116 L186 132 Z" fill="${DRAGON.spike}" stroke="${O}" stroke-width="2"/>
    </g>
    <g class="anim-wing" style="transform-origin:66px 128px">
      <path d="M66 128 Q34 96 26 120 Q40 122 36 136 Q50 132 54 146 Z" fill="${DRAGON.wing}" stroke="${O}" stroke-width="${W}"/>
    </g>
    <g class="anim-wing" style="transform-origin:134px 128px;animation-delay:.15s">
      <path d="M134 128 Q166 96 174 120 Q160 122 164 136 Q150 132 146 146 Z" fill="${DRAGON.wing}" stroke="${O}" stroke-width="${W}"/>
    </g>
    <g class="anim-breathe" style="transform-origin:100px 192px">
      <ellipse cx="100" cy="154" rx="44" ry="38" fill="${DRAGON.skin}" stroke="${O}" stroke-width="${W}"/>
      <ellipse cx="100" cy="162" rx="25" ry="25" fill="${DRAGON.belly}"/>
      <path d="M80 152 H120 M78 164 H122 M82 176 H118" stroke="#EAD58A" stroke-width="2"/>
      <ellipse cx="80" cy="189" rx="13" ry="7" fill="${DRAGON.skin}" stroke="${O}" stroke-width="${W}"/>
      <ellipse cx="120" cy="189" rx="13" ry="7" fill="${DRAGON.skin}" stroke="${O}" stroke-width="${W}"/>
      <path d="M75 187 V191 M80 186 V191 M85 187 V191 M115 187 V191 M120 186 V191 M125 187 V191" stroke="${O}" stroke-width="${D}"/>
    </g>`,
  front: `
    <path d="M74 54 L64 26 L90 46 Z" fill="${DRAGON.horn}" stroke="${O}" stroke-width="${W}"/>
    <path d="M126 54 L136 26 L110 46 Z" fill="${DRAGON.horn}" stroke="${O}" stroke-width="${W}"/>
    <path d="M92 46 L100 34 L108 46 Z" fill="${DRAGON.spike}" stroke="${O}" stroke-width="2"/>
    <ellipse cx="100" cy="84" rx="50" ry="40" fill="${DRAGON.skin}" stroke="${O}" stroke-width="${W}"/>
    <ellipse cx="100" cy="104" rx="23" ry="14" fill="${DRAGON.light}"/>
    <circle cx="94" cy="100" r="1.8" fill="${O}"/>
    <circle cx="106" cy="100" r="1.8" fill="${O}"/>`,
  faceIdle: `
    <g class="anim-blink">
      <ellipse cx="80" cy="84" rx="8" ry="9.5" fill="${P.ink}"/>
      <ellipse cx="120" cy="84" rx="8" ry="9.5" fill="${P.ink}"/>
      <circle cx="83" cy="80" r="3" fill="#fff"/>
      <circle cx="123" cy="80" r="3" fill="#fff"/>
      <circle cx="78" cy="88" r="1.3" fill="#fff"/>
      <circle cx="118" cy="88" r="1.3" fill="#fff"/>
    </g>
    <ellipse cx="66" cy="100" rx="8" ry="5" fill="${P.blush}" opacity=".6"/>
    <ellipse cx="134" cy="100" rx="8" ry="5" fill="${P.blush}" opacity=".6"/>
    <path d="M94 110 Q100 114 106 110" stroke="${O}" stroke-width="2" fill="none"/>
    <path d="M102 111 L104 115 L106 110" fill="#fff" stroke="${O}" stroke-width="1"/>`,
  faceHappy: `
    <path d="M71 86 Q80 76 89 86 M111 86 Q120 76 129 86" stroke="${P.ink}" stroke-width="3.5" fill="none"/>
    <ellipse cx="66" cy="100" rx="8" ry="5" fill="${P.blush}" opacity=".9"/>
    <ellipse cx="134" cy="100" rx="8" ry="5" fill="${P.blush}" opacity=".9"/>
    <path d="M92 109 Q100 121 108 109 Z" fill="#E05A6E" stroke="${O}" stroke-width="2"/>`,
};
