// ─────────────────────────────────────────────
// 보상 규칙 수치 (밸런스는 여기만 고치면 됩니다)
// ─────────────────────────────────────────────

/** 승인된 책 1권당 별사탕 */
export const CANDY_PER_BOOK = 2;
/** 🌟 칭찬 보너스 승인 */
export const PRAISE_BONUS = 1;
/** 🧠 깊은 생각 보너스: AI 사서 인터뷰 4단계를 완주하고 독후감을 낸 책 */
export const DEEP_THOUGHT_BONUS = 1;
/** 묘인족 파트너와 함께 읽으면 */
export const CAT_CANDY_BONUS = 1;
export const CAT_XP_BONUS = 1;
/** 책 1권당 파트너 친밀도 XP */
export const XP_PER_BOOK = 1;

/** 간식 주기: 별사탕 cost 개 → 친밀도 XP */
export const SNACK = { cost: 2, xp: 3 } as const;

/** 친밀도 레벨이 오르는 누적 XP (레벨 1 ~ 5) */
export const AFFINITY_LEVELS = [5, 12, 22, 35, 50];

/** 비밀 퍼즐 1판의 조각 수 (2x2) */
export const PIECES_PER_PUZZLE = 4;

/** 부모 플레이어: 하루에 보상받는 책 권수 (기록은 몇 권이든 자동 승인) */
export const PARENT_DAILY_REWARD_LIMIT = 1;
