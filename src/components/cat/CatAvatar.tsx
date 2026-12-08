import type { Equipped } from "@/lib/types";
import { ITEM_ART } from "./itemArt";

const FUR = "#F7A65A";
const STRIPE = "#E08A3C";
const LIGHT = "#FFE7C7";
const PINK = "#FF9EAA";
const LINE = "#5C3A21";

function Layer({ id }: { id: string | null }) {
  if (!id || !ITEM_ART[id]) return null;
  return <g>{ITEM_ART[id].art}</g>;
}

/**
 * 고양이 + 착용 아이템 레이어 (배경 제외)
 * 레이어 순서: 꼬리 → 몸통 → 의상 → 머리 → 얼굴장식 → 모자 → 소품
 */
export function CatAvatar({ equipped, happy = false, className }: { equipped: Equipped; happy?: boolean; className?: string }) {
  return (
    <svg viewBox="-10 -20 220 222" className={className} role="img" aria-label="냥이 캐릭터">
      {/* 바닥 그림자 */}
      <ellipse cx="100" cy="196" rx="58" ry="6" fill="#000" opacity=".12" />

      {/* 꼬리 */}
      <g className="anim-tail" style={{ transformOrigin: "138px 174px" }}>
        <path d="M138 174 C 186 172, 192 122, 168 108" stroke={LINE} strokeWidth="17" fill="none" strokeLinecap="round" />
        <path d="M138 174 C 186 172, 192 122, 168 108" stroke={FUR} strokeWidth="11" fill="none" strokeLinecap="round" />
        <path d="M181 146 L171 141 M185 128 L174 126" stroke={STRIPE} strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* 몸통 */}
      <g className="anim-breathe" style={{ transformOrigin: "100px 192px" }}>
        <ellipse cx="100" cy="152" rx="46" ry="40" fill={FUR} stroke={LINE} strokeWidth="3" />
        <ellipse cx="100" cy="160" rx="26" ry="26" fill={LIGHT} />
        <ellipse cx="80" cy="188" rx="13" ry="8" fill={FUR} stroke={LINE} strokeWidth="3" />
        <ellipse cx="120" cy="188" rx="13" ry="8" fill={FUR} stroke={LINE} strokeWidth="3" />
        <path d="M76 186 V191 M84 186 V191 M116 186 V191 M124 186 V191" stroke={LINE} strokeWidth="1.5" strokeLinecap="round" />
      </g>

      <Layer id={equipped.outfit} />

      {/* 머리 */}
      <g>
        <path d="M54 72 L58 26 L92 50 Z" fill={FUR} stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <path d="M61 61 L63 39 L81 51 Z" fill={PINK} />
        <path d="M146 72 L142 26 L108 50 Z" fill={FUR} stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <path d="M139 61 L137 39 L119 51 Z" fill={PINK} />
        <ellipse cx="100" cy="88" rx="54" ry="43" fill={FUR} stroke={LINE} strokeWidth="3" />
        <path d="M100 47 V60 M88 49 L91 59 M112 49 L109 59" stroke={STRIPE} strokeWidth="4" strokeLinecap="round" />
        <path d="M47 84 H56 M48 94 H57 M153 84 H144 M152 94 H143" stroke={STRIPE} strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="100" cy="106" rx="21" ry="13" fill={LIGHT} />

        {happy ? (
          <path d="M70 90 Q78 80 86 90 M114 90 Q122 80 130 90" stroke="#3B2414" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        ) : (
          <g className="anim-blink">
            <ellipse cx="78" cy="88" rx="7" ry="9" fill="#3B2414" />
            <ellipse cx="122" cy="88" rx="7" ry="9" fill="#3B2414" />
            <circle cx="80.5" cy="84.5" r="2.6" fill="#fff" />
            <circle cx="124.5" cy="84.5" r="2.6" fill="#fff" />
          </g>
        )}

        <ellipse cx="64" cy="104" rx="9" ry="5.5" fill={PINK} opacity={happy ? 0.85 : 0.5} />
        <ellipse cx="136" cy="104" rx="9" ry="5.5" fill={PINK} opacity={happy ? 0.85 : 0.5} />
        <path d="M95 99 L105 99 L100 105 Z" fill="#F27C8E" stroke={LINE} strokeWidth="1" strokeLinejoin="round" />
        {happy ? (
          <path d="M92 107 Q100 120 108 107 Z" fill="#E05A6E" stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
        ) : (
          <path d="M100 105 Q100 112 93 111 M100 105 Q100 112 107 111" stroke={LINE} strokeWidth="2" fill="none" strokeLinecap="round" />
        )}
        <path d="M74 104 L48 100 M74 109 L48 113 M126 104 L152 100 M126 109 L152 113" stroke={LINE} strokeWidth="1.5" strokeLinecap="round" opacity=".7" />
      </g>

      <Layer id={equipped.face} />
      <Layer id={equipped.hat} />
      <Layer id={equipped.prop} />
    </svg>
  );
}
