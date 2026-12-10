import { CHARACTERS, DEFAULT_CHARACTER_ID, ITEMS, STAGES, getCharacterSafe, isKnownCharacter } from "../data/catalog";
import { GENRE_META } from "./genres";
import type { BookRecord, ItemDef, ReadingStats, StageDefinition, UnlockCondition } from "./types";

/** 별사탕: 승인된 책 1권당, 파트너 특기 분야면 보너스 */
export const CANDIES_PER_BOOK = 3;
export const CANDY_SPECIALTY_BONUS = 2;

/** 삭제 표시가 없는 책 (화면에 보여줄 책) */
export function visibleBooks(books: BookRecord[]): BookRecord[] {
  return books.filter((b) => !b.deletedAt);
}

const approvedBooks = (books: BookRecord[]) => books.filter((b) => b.status === "APPROVED" && !b.deletedAt);

/** 승인된 책만 세어 누적/분야별 권수를 계산 */
export function computeStats(books: BookRecord[]): ReadingStats {
  const stats: ReadingStats = {
    total: 0,
    byGenre: { SCIENCE: 0, LITERATURE: 0, HISTORY: 0, ART: 0, ETC: 0 },
  };
  for (const b of approvedBooks(books)) {
    stats.total += 1;
    stats.byGenre[b.genre] += 1;
  }
  return stats;
}

/** 조건 진행도 (current 는 target 을 넘지 않음) */
export function getProgress(cond: UnlockCondition, stats: ReadingStats) {
  if (cond.type === "FREE") return { current: 0, target: 0 };
  const have = cond.type === "TOTAL" ? stats.total : stats.byGenre[cond.genre];
  return { current: Math.min(have, cond.count), target: cond.count };
}

export function meetsCondition(cond: UnlockCondition, stats: ReadingStats): boolean {
  const { current, target } = getProgress(cond, stats);
  return current >= target;
}

export function conditionLabel(cond: UnlockCondition): string {
  switch (cond.type) {
    case "FREE":
      return "처음부터 함께";
    case "TOTAL":
      return `책 ${cond.count}권 읽기`;
    case "GENRE":
      return `${GENRE_META[cond.genre].short} 책 ${cond.count}권 읽기`;
  }
}

/** 승인된 책으로 계산되는 모든 진행 값. 저장값이 아니라 이 계산이 진실의 원천입니다. */
export interface DerivedProgress {
  stats: ReadingStats;
  itemIds: string[];
  characterIds: string[];
  stageIds: string[];
  starCandies: number;
  characterAffinity: Record<string, number>;
}

export function deriveProgress(books: BookRecord[]): DerivedProgress {
  const stats = computeStats(books);
  let starCandies = 0;
  const characterAffinity: Record<string, number> = {};
  for (const b of approvedBooks(books)) {
    // 파트너 기록이 없거나(예전 기록) 카탈로그에서 사라진 캐릭터면 기본 캐릭터로 계산
    const partnerId = isKnownCharacter(b.partnerId) ? b.partnerId : DEFAULT_CHARACTER_ID;
    const specialty = getCharacterSafe(partnerId).specialtyGenre === b.genre;
    starCandies += CANDIES_PER_BOOK + (specialty ? CANDY_SPECIALTY_BONUS : 0);
    characterAffinity[partnerId] = (characterAffinity[partnerId] ?? 0) + 1 + (specialty ? 1 : 0);
  }
  return {
    stats,
    itemIds: ITEMS.filter((i) => meetsCondition(i.condition, stats)).map((i) => i.id),
    characterIds: CHARACTERS.filter((c) => meetsCondition(c.condition, stats)).map((c) => c.id),
    stageIds: STAGES.filter((s) => meetsCondition(s.condition, stats)).map((s) => s.id),
    starCandies,
    characterAffinity,
  };
}

/** 지금 조건을 만족하지만 아직 보유 목록에 없는 아이템 */
export function findNewlyUnlocked(ownedIds: string[], stats: ReadingStats): ItemDef[] {
  const owned = new Set(ownedIds);
  return ITEMS.filter((i) => !owned.has(i.id) && meetsCondition(i.condition, stats));
}

/** 열린 스테이지 중 가장 높은 단계 */
export function currentStage(unlockedStageIds: string[]): StageDefinition {
  const open = new Set(unlockedStageIds);
  let cur = STAGES[0];
  for (const s of STAGES) if (open.has(s.id)) cur = s;
  return cur;
}

/** 다음 스테이지와 남은 권수 */
export function nextStage(stats: ReadingStats): { stage: StageDefinition; remaining: number } | null {
  for (const s of STAGES) {
    const { current, target } = getProgress(s.condition, stats);
    if (current < target) return { stage: s, remaining: target - current };
  }
  return null;
}

/** 해금까지 가장 가까운 잠긴 아이템 (말풍선 힌트용) */
export function nextGoal(ownedIds: string[], stats: ReadingStats): { item: ItemDef; remaining: number } | null {
  const owned = new Set(ownedIds);
  let best: { item: ItemDef; remaining: number } | null = null;
  for (const item of ITEMS) {
    if (owned.has(item.id)) continue;
    const { current, target } = getProgress(item.condition, stats);
    const remaining = target - current;
    if (remaining > 0 && (!best || remaining < best.remaining)) best = { item, remaining };
  }
  return best;
}

/** 친밀도 → 하트 단계 (0~5) */
export function affinityLevel(points: number): number {
  return Math.min(5, Math.floor(points / 3));
}
