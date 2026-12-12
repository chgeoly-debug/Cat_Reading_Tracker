import { normalizeWorldState } from "../utils/migration";
import type { BookRecord, UserState, WorldState } from "./types";

// ─────────────────────────────────────────────
// 두 기기(또는 백업 파일)의 가족 상태 병합 (두 입력 모두 migrateWorldState 를 거친 현재 형식)
//  - 프로필: id 기준. 한쪽에만 있으면 그대로, 양쪽에 있으면 아래 규칙으로 합침
//    · 책: id 기준, updatedAt 이 더 최근인 쪽 (삭제 표시 포함)
//    · 간식 장부 · 영입 종족 · 보존 캐릭터: 합집합
//    · 이름·종족·착용·파트너·삭제 표시: profile.updatedAt 이 더 최근인 쪽
//  - 선물 장부: id 기준 합집합
//  - PIN: world.updatedAt 이 더 최근인 쪽
//  - 해금·별사탕·친밀도 등 계산값: 병합된 기록으로 다시 계산 (normalizeWorldState)
// 결과는 normalizeWorldState 를 거쳐 키 순서·정렬이 항상 같다 → 비교 가능
// ─────────────────────────────────────────────

function newerBook(a: BookRecord, b: BookRecord): BookRecord {
  if (a.updatedAt !== b.updatedAt) return a.updatedAt > b.updatedAt ? a : b;
  // 같은 시각이면 삭제 쪽을 우선해 지운 책이 되살아나지 않게
  if (!!a.deletedAt !== !!b.deletedAt) return a.deletedAt ? a : b;
  return a;
}

function unionById<T extends { id: string }>(a: T[], b: T[]): T[] {
  const m = new Map<string, T>();
  for (const x of [...a, ...b]) if (!m.has(x.id)) m.set(x.id, x);
  return [...m.values()];
}

function mergeProfiles(a: UserState, b: UserState): UserState {
  const books = new Map<string, BookRecord>();
  for (const bk of [...a.books, ...b.books]) {
    const cur = books.get(bk.id);
    books.set(bk.id, cur ? newerBook(cur, bk) : bk);
  }
  const base = b.updatedAt > a.updatedAt ? b : a;
  const other = base === a ? b : a;
  return {
    ...other, // 모르는 필드 보존 (base 가 우선)
    ...base,
    books: [...books.values()],
    snacks: unionById(a.snacks, b.snacks),
    recruitedTribes: [...new Set([...a.recruitedTribes, ...b.recruitedTribes])],
    grantedCharacterIds: [...new Set([...a.grantedCharacterIds, ...b.grantedCharacterIds])],
    // 한 번 연 것은 닫히지 않음
    ownedItemIds: [...new Set([...a.ownedItemIds, ...b.ownedItemIds])],
    unlockedCharacterIds: [...new Set([...a.unlockedCharacterIds, ...b.unlockedCharacterIds])],
    unlockedStageIds: [...new Set([...a.unlockedStageIds, ...b.unlockedStageIds])],
  };
}

export function mergeWorlds(local: WorldState, remote: WorldState): WorldState {
  const profiles = new Map<string, UserState>();
  for (const p of [...local.profiles, ...remote.profiles]) {
    const cur = profiles.get(p.childProfileId);
    profiles.set(p.childProfileId, cur ? mergeProfiles(cur, p) : p);
  }
  const base = remote.updatedAt > local.updatedAt ? remote : local;
  const other = base === remote ? local : remote;
  const merged = normalizeWorldState({
    ...other, // 모르는 필드 보존 (base 가 우선)
    ...base,
    // 서로 다른 기기에서 처음 만든 세계 id 가 다르면 항상 같은 쪽으로 (결정적)
    worldId: local.worldId < remote.worldId ? local.worldId : remote.worldId,
    profiles: [...profiles.values()],
    gifts: unionById(local.gifts, remote.gifts),
  } as unknown as Record<string, unknown>);
  // normalizeWorldState 는 위 입력에 대해 항상 성공하지만 타입상 null 가능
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

export const sameWorld = (a: WorldState, b: WorldState) => stableStringify(a) === stableStringify(b);
