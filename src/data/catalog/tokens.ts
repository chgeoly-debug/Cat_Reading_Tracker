// ─────────────────────────────────────────────
// 공통 그래픽 스타일 토큰
//  - 새 캐릭터/아이템/장면을 그릴 때 이 값을 쓰면 전체 그림의 통일감이 유지됩니다.
//  - 화면에서는 모든 에셋이 '도트 렌더러'(lib/pixel/pixelize.ts)를 거칩니다:
//    격자에 맞춰 래스터화 → PIXEL_PALETTE 의 가장 가까운 색으로 → 1px 도트 외곽선.
//    그래서 SVG 는 평소처럼 그려도 되고, 결과는 항상 같은 16비트 레트로 도트 스타일이 됩니다.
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

/**
 * 16비트 레트로 도트 팔레트 (따뜻한 톤). 모든 픽셀은 이 색 중 하나로 맞춰집니다.
 * 색을 추가하면 모든 그림에 바로 반영됩니다. 맨 앞 = 도트 외곽선 색.
 */
export const PIXEL_PALETTE = [
  "#3B2A20", // 0 외곽선 (진한 밤색)
  "#1E1A1C", // 검정
  "#5C3A21", "#7A4A2A", "#8B5A2B", "#A8744A", "#C9935E", "#E2B184", // 갈색 계열
  "#F4D3A8", "#FFE7C7", "#FFF4E0", "#FFFFFF", // 크림·흰색
  "#B83A3A", "#E05A4F", "#F28B82", "#FFB4C2", "#FF9EAA", "#F7A1C4", // 빨강·분홍
  "#D9682B", "#F28C38", "#F7A65A", "#F9C574", "#F9D56E", "#FFF1B3", // 주황·노랑
  "#3E7A4E", "#5FAE84", "#8FD3B0", "#BDEBD2", // 초록
  "#2F6F8F", "#4FA3D1", "#86C5F0", "#C6E6FB", "#28335C", "#3D4F8A", // 하늘·파랑·남색
  "#6B4C9A", "#9C7BD0", "#B8A2E3", "#D8C8F4", // 보라
  "#4A4248", "#7D7378", "#B5ABA8", "#DCD4CE", "#F4EFE6", // 회색·종이색
] as const;

/** 흑백 도트 선화(색을 잃은 상태)에 쓰는 색 */
export const LINEART = { line: "#4A4248", shade: "#DCD4CE", paper: "#F4EFE6" } as const;
