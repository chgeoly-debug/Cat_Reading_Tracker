// ─────────────────────────────────────────────
// 공통 그래픽 스타일 토큰
//  - 새 캐릭터/아이템/스테이지를 그릴 때 이 값을 쓰면 전체 그림의 통일감이 유지됩니다.
//  - 둥근 마감(stroke-linecap/linejoin: round)은 globals.css 의 .nb-asset 규칙으로 모든 에셋에 자동 적용됩니다.
//  - 부드러운 드롭섀도우는 HybridAssetRenderer 가 SVG 필터(#nb-soft-shadow)로 넣어 줍니다.
// ─────────────────────────────────────────────

export const TOKENS = {
  /** 외곽선: 캐릭터 몸 테두리는 main, 눈썹·수염 같은 디테일은 detail */
  outline: { color: "#5C3A21", main: 3, detail: 1.5 },

  /** 파스텔 팔레트 */
  palette: {
    cream: "#FFF4E6",
    butter: "#FFF1B3",
    peach: "#FFD8BE",
    apricot: "#F7A65A",
    blush: "#FFB4C2",
    pink: "#FF9EAA",
    lavender: "#D8C8F4",
    lilac: "#B8A2E3",
    mint: "#BDEBD2",
    sage: "#8FD3B0",
    sky: "#C6E6FB",
    cocoa: "#B8977A",
    ink: "#3B2414",
    white: "#FFFFFF",
  },

  /** 부드러운 그림자 */
  shadow: { id: "nb-soft-shadow", dx: 0, dy: 2.5, blur: 2.5, color: "#7A4A2A", opacity: 0.2 },
} as const;

const { shadow } = TOKENS;

/** 모든 에셋 SVG 안에 넣는 공통 <defs> (같은 id 가 여러 번 나와도 내용이 같아 안전) */
export const SHARED_SVG_DEFS = `
  <filter id="${shadow.id}" x="-20%" y="-20%" width="140%" height="150%" color-interpolation-filters="sRGB">
    <feDropShadow dx="${shadow.dx}" dy="${shadow.dy}" stdDeviation="${shadow.blur}" flood-color="${shadow.color}" flood-opacity="${shadow.opacity}"/>
  </filter>
`;
