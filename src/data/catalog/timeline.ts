// ─────────────────────────────────────────────
// 📜 책장 탭의 성장 타임라인 (누적 보상 권수 기준 · 설명용 데이터)
//  실제 해금은 각 카탈로그(stages · tribes · puzzles …)의 조건으로 계산됩니다.
//  조건을 바꾸면 여기 문구도 함께 맞춰 주세요.
// ─────────────────────────────────────────────

export interface Milestone {
  count: number;
  emoji: string;
  title: string;
  detail: string;
}

export const TIMELINE: Milestone[] = [
  { count: 1, emoji: "🌱", title: "도서관 25% 복원", detail: "첫 아이템 + 첫 퍼즐 조각" },
  { count: 2, emoji: "🌈", title: "도서관 50% 복원", detail: "별사탕 간식으로 첫 친밀도 레벨업" },
  { count: 3, emoji: "🐾", title: "두 번째 동물 사서 영입", detail: "메인 옆 파트너로 함께 · 도서관 75% 복원" },
  { count: 4, emoji: "👑", title: "첫 비밀 퍼즐 완성", detail: "전설 아이템 + 도서관 100% + 세계 지도 · 먹물 마을로 이동 가능" },
  { count: 6, emoji: "🐾", title: "세 번째 동물 사서 영입", detail: "동물 사서단이 더 북적북적" },
  { count: 8, emoji: "🧩", title: "두 번째 비밀 퍼즐", detail: "전설 『황금 깃펜』 (조각을 빨리 모으면 더 일찍!)" },
  { count: 12, emoji: "🔖", title: "히든 정령족 루미 합류", detail: "책 12권의 온기로 깨어난 책갈피 정령" },
];
