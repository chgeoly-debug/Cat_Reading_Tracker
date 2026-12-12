// ─────────────────────────────────────────────
// 공통 그래픽 스타일 토큰 (2D 카툰 스티커 스타일)
//  - 새 캐릭터/아이템/장면을 그릴 때 이 값을 쓰면 전체 그림의 통일감이 유지됩니다.
//  - 모든 그림은 SVG 벡터 그대로 화면에 그려집니다 (components/art/Art.tsx).
//    캐릭터·착용 아이템에는 흰색 스티커 테두리와 부드러운 그림자가 자동으로 붙습니다.
// ─────────────────────────────────────────────

/** 외곽선 색 (짙은 네이비) */
export const INK = "#2D2A3E";

export const TOKENS = {
  /** 외곽선: 몸·아이템 테두리는 main, 수염·주름 같은 디테일은 detail. 끝과 모서리는 항상 둥글게 */
  outline: { color: INK, main: 3, detail: 2 },

  /** 화사한 파스텔·비비드 팔레트 */
  palette: {
    cream: "#FFF8EC",
    butter: "#FFE66D",
    lemon: "#FFF3A8",
    peach: "#FFD3B0",
    orange: "#FF9F43",
    tangerine: "#FF7F2A",
    blush: "#FF8FAB",
    pink: "#FF6B9A",
    candy: "#FFB3C8",
    lavender: "#D7C4FF",
    violet: "#A67CFF",
    mint: "#B8F2D8",
    green: "#4CD38A",
    leaf: "#2FB872",
    sky: "#8FD6FF",
    blue: "#3FA9F5",
    navy: "#3B4BA8",
    red: "#FF5A5F",
    cocoa: "#C89464",
    wood: "#B9733F",
    ink: INK,
    white: "#FFFFFF",
  },
} as const;

/** 흑백 선화(색을 잃은 상태): 외곽선은 남기고 면은 종이색으로 */
export const LINEART = { line: "#4A4560", shade: "#E3E0EC", paper: "#F8F6F2" } as const;

/** SVG 안에서 쓰는 둥근 외곽선 속성 */
export const STROKE = `stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
