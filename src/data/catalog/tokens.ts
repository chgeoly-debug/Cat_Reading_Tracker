// ─────────────────────────────────────────────
// 공통 그래픽 스타일 토큰 (클래식 스타일: 처음 버전의 그림체)
//  - 새 캐릭터/아이템/장면을 그릴 때 이 값을 쓰면 전체 그림의 통일감이 유지됩니다.
//  - 모든 그림은 SVG 벡터 그대로 화면에 그려집니다 (components/art/Art.tsx).
//    캐릭터·착용 아이템에는 흰색 스티커 테두리와 부드러운 그림자가 자동으로 붙습니다.
// ─────────────────────────────────────────────

/** 외곽선 색 (따뜻한 짙은 갈색, 처음 버전의 고양이 외곽선) */
export const INK = "#5C3A21";

export const TOKENS = {
  /** 외곽선: 몸·아이템 테두리는 main, 수염·주름 같은 디테일은 detail */
  outline: { color: INK, main: 3, detail: 2 },

  /** 처음 버전의 포근한 원색·파스텔 팔레트 */
  palette: {
    cream: "#FFF3D6",
    butter: "#FAF089",
    lemon: "#FEFCBF",
    peach: "#FFE7C7",
    orange: "#F6AD55",
    tangerine: "#DD6B20",
    blush: "#FF9EAA",
    pink: "#ED64A6",
    candy: "#FBB6CE",
    lavender: "#D6BCFA",
    violet: "#9F7AEA",
    mint: "#9AE6B4",
    green: "#68D391",
    leaf: "#38A169",
    sky: "#BEE3F8",
    blue: "#3182CE",
    navy: "#2C5282",
    red: "#E53E3E",
    cocoa: "#C98B54",
    wood: "#8B5A2B",
    ink: INK,
    white: "#FFFFFF",
  },
} as const;

/** 흑백 선화(색을 잃은 상태): 외곽선은 남기고 면은 종이색으로 (따뜻한 연필 톤) */
export const LINEART = { line: "#6B5444", shade: "#EADFD3", paper: "#FBF6EF" } as const;

/** SVG 안에서 쓰는 둥근 외곽선 속성 */
export const STROKE = `stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
