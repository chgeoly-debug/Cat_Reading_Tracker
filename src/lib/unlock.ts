import { GENRE_META } from "./genres";
import { ITEMS } from "./items";
import type { BookRecord, ItemDef, ReadingStats, UnlockCondition } from "./types";

/** 삭제 표시가 없는 책 (화면에 보여줄 책) */
export function visibleBooks(books: BookRecord[]): BookRecord[] {
  return books.filter((b) => !b.deletedAt);
}

/** 승인된 책만 세어 누적/분야별 권수를 계산 */
export function computeStats(books: BookRecord[]): ReadingStats {
  const stats: ReadingStats = {
    total: 0,
    byGenre: { SCIENCE: 0, LITERATURE: 0, HISTORY: 0, ART: 0, ETC: 0 },
  };
  for (const b of books) {
    if (b.status !== "APPROVED" || b.deletedAt) continue;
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
      return "기본 아이템";
    case "TOTAL":
      return `책 ${cond.count}권 읽기`;
    case "GENRE":
      return `${GENRE_META[cond.genre].short} 책 ${cond.count}권 읽기`;
  }
}

/** 지금 조건을 만족하지만 아직 보유 목록에 없는 아이템 */
export function findNewlyUnlocked(ownedIds: string[], stats: ReadingStats): ItemDef[] {
  const owned = new Set(ownedIds);
  return ITEMS.filter((i) => !owned.has(i.id) && meetsCondition(i.condition, stats));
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
