// ─────────────────────────────────────────────
// 캐릭터 SVG 레이어 (좌표계 0 0 200 200, 바닥선 y≈192)
//  back      : 꼬리·몸통 등 의상보다 뒤에 그려질 부분
//  front     : 머리 등 의상보다 앞에 그려질 부분
//  faceIdle  : 평소 표정
//  faceBlink : 눈 감은 프레임 (도트 애니메이션으로 깜빡임)
//  faceHappy : 쓰다듬었을 때 표정
// 기준 캐릭터(모모)의 부위 위치: 머리 위 y≈45, 눈 78/122,88, 목 y≈135, 오른발 120,188
// ─────────────────────────────────────────────

import { TOKENS } from "../tokens";

const O = TOKENS.outline.color;
const W = TOKENS.outline.main;
const D = TOKENS.outline.detail;
const P = TOKENS.palette;

// ── 치즈냥 모모 (묘인족) ─────────────────────────
// 자연스러운 치즈 아기 고양이: 이마의 M 무늬, 흰 주둥이·가슴, 하늘색 리본 목줄
const M = { fur: "#F7A65A", stripe: "#D9682B", light: "#FFF4E0", pink: "#FF9EAA", ribbon: "#86C5F0", ribbonDark: "#4FA3D1", bell: "#F9D56E" };

export const MOMO_ART = {
  back: `
    <g class="anim-tail" style="transform-origin:136px 176px">
      <path d="M136 176 C 182 176, 190 128, 166 110" stroke="${O}" stroke-width="17" fill="none"/>
      <path d="M136 176 C 182 176, 190 128, 166 110" stroke="${M.fur}" stroke-width="11" fill="none"/>
      <path d="M180 150 L170 146 M184 132 L173 130 M176 116 L167 119" stroke="${M.stripe}" stroke-width="4"/>
      <circle cx="166" cy="110" r="5" fill="${M.light}"/>
    </g>
    <g class="anim-breathe" style="transform-origin:100px 192px">
      <path d="M58 164 Q56 118 100 116 Q144 118 142 164 Q142 192 100 192 Q58 192 58 164 Z" fill="${M.fur}" stroke="${O}" stroke-width="${W}"/>
      <path d="M78 130 Q100 124 122 130 Q126 170 100 176 Q74 170 78 130 Z" fill="${M.light}"/>
      <path d="M62 150 H72 M60 162 H71 M138 150 H128 M140 162 H129" stroke="${M.stripe}" stroke-width="4"/>
      <ellipse cx="80" cy="188" rx="13" ry="8" fill="${M.light}" stroke="${O}" stroke-width="${W}"/>
      <ellipse cx="120" cy="188" rx="13" ry="8" fill="${M.light}" stroke="${O}" stroke-width="${W}"/>
      <path d="M76 185 V191 M84 185 V191 M116 185 V191 M124 185 V191" stroke="${O}" stroke-width="${D}"/>
      <path d="M68 130 Q100 142 132 130 L132 138 Q100 150 68 138 Z" fill="${M.ribbon}" stroke="${O}" stroke-width="2.5"/>
      <path d="M100 141 L84 132 L84 150 Z M100 141 L116 132 L116 150 Z" fill="${M.ribbon}" stroke="${O}" stroke-width="2.5"/>
      <path d="M88 136 L90 146 M112 136 L110 146" stroke="${M.ribbonDark}" stroke-width="2"/>
      <circle cx="100" cy="141" r="4.5" fill="${M.ribbonDark}" stroke="${O}" stroke-width="2"/>
      <circle cx="100" cy="153" r="5" fill="${M.bell}" stroke="${O}" stroke-width="2"/>
      <path d="M97 155 H103" stroke="${O}" stroke-width="1.5"/>
    </g>`,
  front: `
    <path d="M52 76 L56 28 L94 52 Z" fill="${M.fur}" stroke="${O}" stroke-width="${W}"/>
    <path d="M60 64 L62 41 L81 53 Z" fill="${M.pink}"/>
    <path d="M148 76 L144 28 L106 52 Z" fill="${M.fur}" stroke="${O}" stroke-width="${W}"/>
    <path d="M140 64 L138 41 L119 53 Z" fill="${M.pink}"/>
    <path d="M100 46 Q146 46 152 84 Q156 108 140 120 Q124 132 100 132 Q76 132 60 120 Q44 108 48 84 Q54 46 100 46 Z" fill="${M.fur}" stroke="${O}" stroke-width="${W}"/>
    <path d="M88 50 L92 62 L100 54 L108 62 L112 50" stroke="${M.stripe}" stroke-width="4" fill="none"/>
    <path d="M100 56 V66" stroke="${M.stripe}" stroke-width="3.5"/>
    <path d="M49 86 H58 M50 97 H59 M151 86 H142 M150 97 H141" stroke="${M.stripe}" stroke-width="3.5"/>
    <path d="M78 104 Q86 96 100 98 Q114 96 122 104 Q124 122 100 124 Q76 122 78 104 Z" fill="${M.light}"/>
    <path d="M95 101 L105 101 L100 107 Z" fill="#F28B82" stroke="${O}" stroke-width="1.2"/>
    <path d="M78 108 L50 103 M78 113 L50 117 M122 108 L150 103 M122 113 L150 117" stroke="${O}" stroke-width="${D}" opacity=".75"/>`,
  faceIdle: `
    <g class="anim-blink">
      <ellipse cx="78" cy="88" rx="7.5" ry="9" fill="${P.ink}"/>
      <ellipse cx="122" cy="88" rx="7.5" ry="9" fill="${P.ink}"/>
      <circle cx="81" cy="84" r="3" fill="#fff"/>
      <circle cx="125" cy="84" r="3" fill="#fff"/>
    </g>
    <ellipse cx="64" cy="106" rx="8" ry="5" fill="${M.pink}" opacity=".6"/>
    <ellipse cx="136" cy="106" rx="8" ry="5" fill="${M.pink}" opacity=".6"/>
    <path d="M100 107 Q100 114 93 113 M100 107 Q100 114 107 113" stroke="${O}" stroke-width="2" fill="none"/>`,
  faceBlink: `
    <path d="M70 90 Q78 94 86 90 M114 90 Q122 94 130 90" stroke="${P.ink}" stroke-width="3.5" fill="none"/>
    <ellipse cx="64" cy="106" rx="8" ry="5" fill="${M.pink}" opacity=".6"/>
    <ellipse cx="136" cy="106" rx="8" ry="5" fill="${M.pink}" opacity=".6"/>
    <path d="M100 107 Q100 114 93 113 M100 107 Q100 114 107 113" stroke="${O}" stroke-width="2" fill="none"/>`,
  faceHappy: `
    <path d="M70 91 Q78 80 86 91 M114 91 Q122 80 130 91" stroke="${P.ink}" stroke-width="3.5" fill="none"/>
    <ellipse cx="64" cy="106" rx="9" ry="5.5" fill="${M.pink}" opacity=".9"/>
    <ellipse cx="136" cy="106" rx="9" ry="5.5" fill="${M.pink}" opacity=".9"/>
    <path d="M92 109 Q100 122 108 109 Z" fill="#E05A4F" stroke="${O}" stroke-width="2"/>`,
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
  faceBlink: `
    <path d="M68 101 Q78 107 88 101 M112 101 Q122 107 132 101" stroke="${P.ink}" stroke-width="4" fill="none"/>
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
  faceBlink: `
    <path d="M72 86 Q80 91 88 86 M112 86 Q120 91 128 86" stroke="${P.ink}" stroke-width="3.5" fill="none"/>
    <ellipse cx="66" cy="100" rx="8" ry="5" fill="${P.blush}" opacity=".6"/>
    <ellipse cx="134" cy="100" rx="8" ry="5" fill="${P.blush}" opacity=".6"/>
    <path d="M94 110 Q100 114 106 110" stroke="${O}" stroke-width="2" fill="none"/>`,
  faceHappy: `
    <path d="M71 86 Q80 76 89 86 M111 86 Q120 76 129 86" stroke="${P.ink}" stroke-width="3.5" fill="none"/>
    <ellipse cx="66" cy="100" rx="8" ry="5" fill="${P.blush}" opacity=".9"/>
    <ellipse cx="134" cy="100" rx="8" ry="5" fill="${P.blush}" opacity=".9"/>
    <path d="M92 109 Q100 121 108 109 Z" fill="#E05A6E" stroke="${O}" stroke-width="2"/>`,
};

// ── 레서판다 토리 (수인족 · 역사/예술) ────────────────
// 머리 위 y≈48, 눈 78/122,92, 목 y≈136 (모모와 거의 같은 체형)
const TORI = { fur: "#D9682B", dark: "#5C3A21", white: "#FFF4E0", ring: "#F9C574", nose: "#3B2A20", blush: "#FFB4C2" };

export const TORI_ART = {
  back: `
    <g class="anim-tail" style="transform-origin:134px 176px">
      <path d="M134 176 C 186 182, 196 132, 172 104" stroke="${O}" stroke-width="25" fill="none"/>
      <path d="M134 176 C 186 182, 196 132, 172 104" stroke="${TORI.fur}" stroke-width="19" fill="none"/>
      <path d="M160 172 L164 186 M180 156 L192 162 M186 134 L198 132 M180 114 L190 108" stroke="${TORI.ring}" stroke-width="7"/>
    </g>
    <g class="anim-breathe" style="transform-origin:100px 192px">
      <path d="M60 166 Q58 120 100 118 Q142 120 140 166 Q140 192 100 192 Q60 192 60 166 Z" fill="${TORI.fur}" stroke="${O}" stroke-width="${W}"/>
      <path d="M80 140 Q100 132 120 140 Q124 178 100 182 Q76 178 80 140 Z" fill="${TORI.dark}"/>
      <ellipse cx="80" cy="188" rx="13" ry="8" fill="${TORI.dark}" stroke="${O}" stroke-width="${W}"/>
      <ellipse cx="120" cy="188" rx="13" ry="8" fill="${TORI.dark}" stroke="${O}" stroke-width="${W}"/>
    </g>`,
  front: `
    <circle cx="58" cy="56" r="17" fill="${TORI.fur}" stroke="${O}" stroke-width="${W}"/>
    <circle cx="58" cy="56" r="9" fill="${TORI.dark}"/>
    <path d="M44 48 Q50 38 62 40" stroke="${TORI.white}" stroke-width="4" fill="none"/>
    <circle cx="142" cy="56" r="17" fill="${TORI.fur}" stroke="${O}" stroke-width="${W}"/>
    <circle cx="142" cy="56" r="9" fill="${TORI.dark}"/>
    <path d="M156 48 Q150 38 138 40" stroke="${TORI.white}" stroke-width="4" fill="none"/>
    <path d="M100 48 Q148 48 154 88 Q158 116 138 126 Q122 136 100 136 Q78 136 62 126 Q42 116 46 88 Q52 48 100 48 Z" fill="${TORI.fur}" stroke="${O}" stroke-width="${W}"/>
    <path d="M62 78 Q72 70 84 76 M116 76 Q128 70 138 78" stroke="${TORI.white}" stroke-width="5" fill="none"/>
    <path d="M50 100 Q60 92 74 102 Q72 120 56 118 Z M150 100 Q140 92 126 102 Q128 120 144 118 Z" fill="${TORI.white}"/>
    <path d="M80 106 Q100 96 120 106 Q122 126 100 128 Q78 126 80 106 Z" fill="${TORI.white}"/>
    <path d="M70 96 L80 110 M130 96 L120 110" stroke="${TORI.dark}" stroke-width="4"/>
    <ellipse cx="100" cy="108" rx="7" ry="5" fill="${TORI.nose}"/>`,
  faceIdle: `
    <g class="anim-blink">
      <circle cx="78" cy="92" r="7" fill="${P.ink}"/>
      <circle cx="122" cy="92" r="7" fill="${P.ink}"/>
      <circle cx="80.5" cy="89" r="2.6" fill="#fff"/>
      <circle cx="124.5" cy="89" r="2.6" fill="#fff"/>
    </g>
    <path d="M100 113 Q100 119 94 118 M100 113 Q100 119 106 118" stroke="${O}" stroke-width="2" fill="none"/>`,
  faceBlink: `
    <path d="M71 93 Q78 97 85 93 M115 93 Q122 97 129 93" stroke="${P.ink}" stroke-width="3.5" fill="none"/>
    <path d="M100 113 Q100 119 94 118 M100 113 Q100 119 106 118" stroke="${O}" stroke-width="2" fill="none"/>`,
  faceHappy: `
    <path d="M70 94 Q78 84 86 94 M114 94 Q122 84 130 94" stroke="${P.ink}" stroke-width="3.5" fill="none"/>
    <ellipse cx="62" cy="112" rx="7" ry="4.5" fill="${TORI.blush}" opacity=".9"/>
    <ellipse cx="138" cy="112" rx="7" ry="4.5" fill="${TORI.blush}" opacity=".9"/>
    <path d="M93 115 Q100 126 107 115 Z" fill="#E05A4F" stroke="${O}" stroke-width="2"/>`,
};

// ── 책갈피 정령 루미 (정령족 · 히든) ──────────────────
// 떠 있는 책갈피 몸: 위쪽 y≈52, 눈 84/116,96, 가슴 y≈140
const LUMI = { body: "#D8C8F4", edge: "#9C7BD0", gold: "#F9D56E", glow: "#FFF1B3", star: "#FFFFFF" };

export const LUMI_ART = {
  back: `
    <ellipse cx="100" cy="122" rx="66" ry="76" fill="${LUMI.glow}" opacity=".35" class="anim-glow"/>
    <g class="anim-float">
      <path d="M100 52 Q96 34 104 24 M104 24 Q112 30 106 40" stroke="${LUMI.gold}" stroke-width="4" fill="none"/>
      <circle cx="104" cy="22" r="5" fill="${LUMI.gold}" stroke="${O}" stroke-width="2"/>
      <path d="M64 58 Q64 50 72 50 H128 Q136 50 136 58 V180 L100 160 L64 180 Z" fill="${LUMI.body}" stroke="${O}" stroke-width="${W}"/>
      <path d="M72 60 H128 M72 66 H128" stroke="${LUMI.edge}" stroke-width="2"/>
      <path d="M78 136 H122 M82 146 H118" stroke="${LUMI.edge}" stroke-width="2.5"/>
      <path d="M100 118 L104 126 L112 128 L104 131 L100 139 L96 131 L88 128 L96 126 Z" fill="${LUMI.gold}" stroke="${O}" stroke-width="1.5"/>
    </g>`,
  front: `
    <g class="anim-float">
      <path d="M58 104 Q44 110 46 124 M142 104 Q156 110 154 124" stroke="${LUMI.edge}" stroke-width="5" fill="none"/>
      <circle cx="46" cy="126" r="5" fill="${LUMI.body}" stroke="${O}" stroke-width="2"/>
      <circle cx="154" cy="126" r="5" fill="${LUMI.body}" stroke="${O}" stroke-width="2"/>
    </g>`,
  faceIdle: `
    <g class="anim-float">
      <ellipse cx="86" cy="96" rx="6" ry="7.5" fill="${P.ink}"/>
      <ellipse cx="114" cy="96" rx="6" ry="7.5" fill="${P.ink}"/>
      <circle cx="88" cy="93" r="2.4" fill="#fff"/>
      <circle cx="116" cy="93" r="2.4" fill="#fff"/>
      <ellipse cx="76" cy="108" rx="6" ry="4" fill="${P.blush}" opacity=".7"/>
      <ellipse cx="124" cy="108" rx="6" ry="4" fill="${P.blush}" opacity=".7"/>
      <path d="M95 108 Q100 112 105 108" stroke="${O}" stroke-width="2" fill="none"/>
    </g>`,
  faceBlink: `
    <path d="M80 97 Q86 101 92 97 M108 97 Q114 101 120 97" stroke="${P.ink}" stroke-width="3" fill="none"/>
    <ellipse cx="76" cy="108" rx="6" ry="4" fill="${P.blush}" opacity=".7"/>
    <ellipse cx="124" cy="108" rx="6" ry="4" fill="${P.blush}" opacity=".7"/>
    <path d="M95 108 Q100 112 105 108" stroke="${O}" stroke-width="2" fill="none"/>`,
  faceHappy: `
    <path d="M79 98 Q86 89 93 98 M107 98 Q114 89 121 98" stroke="${P.ink}" stroke-width="3" fill="none"/>
    <ellipse cx="76" cy="108" rx="7" ry="4.5" fill="${P.blush}" opacity=".95"/>
    <ellipse cx="124" cy="108" rx="7" ry="4.5" fill="${P.blush}" opacity=".95"/>
    <path d="M94 107 Q100 117 106 107 Z" fill="#E05A4F" stroke="${O}" stroke-width="2"/>
    <path d="M60 70 L62 76 L68 78 L62 80 L60 86 L58 80 L52 78 L58 76 Z M142 66 L144 71 L149 72 L144 74 L142 79 L140 74 L135 72 L140 71 Z" fill="${LUMI.gold}"/>`,
};
