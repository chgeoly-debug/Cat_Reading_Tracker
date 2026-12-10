import { normalizeUserState } from "./migrations";
import type { BookRecord, UserState } from "./types";
import { deriveProgress } from "./unlock";

// ─────────────────────────────────────────────
// 두 기기(또는 백업 파일)의 상태 병합 (두 입력 모두 migrateUserState 를 거친 현재 형식)
//  - 책: id 기준, updatedAt 이 더 최근인 쪽 (삭제 표시 포함)
//  - 보유 아이템·캐릭터·스테이지·별사탕·친밀도: 병합된 책으로 다시 계산 (해금 조건이 진실의 원천)
//  - 착용 아이템·PIN·파트너: state.updatedAt 이 더 최근인 쪽
// 결과는 normalizeUserState 를 거쳐 키 순서·정렬이 항상 같다 → 비교 가능
// ─────────────────────────────────────────────

function newer(a: BookRecord, b: BookRecord): BookRecord {
  if (a.updatedAt !== b.updatedAt) return a.updatedAt > b.updatedAt ? a : b;
  // 같은 시각이면 삭제 쪽을 우선해 지운 책이 되살아나지 않게
  if (!!a.deletedAt !== !!b.deletedAt) return a.deletedAt ? a : b;
  return a;
}

export function mergeStates(local: UserState, remote: UserState): UserState {
  const byId = new Map<string, BookRecord>();
  for (const b of [...local.books, ...remote.books]) {
    const cur = byId.get(b.id);
    byId.set(b.id, cur ? newer(cur, b) : b);
  }
  const books = [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
  const derived = deriveProgress(books);

  const base = remote.updatedAt > local.updatedAt ? remote : local;
  const other = base === remote ? local : remote;
  const merged = normalizeUserState({
    ...other, // 모르는 필드 보존 (base 가 우선)
    ...base,
    books,
    ownedItemIds: derived.itemIds,
    unlockedCharacterIds: derived.characterIds,
    unlockedStageIds: derived.stageIds,
  });
  // normalizeUserState 는 위 입력에 대해 항상 성공하지만 타입상 null 가능
  return merged ?? local;
}

/** 객체 키를 정렬해 직렬화 (두 상태가 같은지 비교용) */
export function stableStringify(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(",")}]`;
  if (v && typeof v === "object") {
    const entries = Object.entries(v as Record<string, unknown>)
      .filter(([, val]) => val !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, val]) => `${JSON.stringify(k)}:${stableStringify(val)}`).join(",")}}`;
  }
  return JSON.stringify(v);
}

export const sameState = (a: UserState, b: UserState) => stableStringify(a) === stableStringify(b);
