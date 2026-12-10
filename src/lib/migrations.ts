// ─────────────────────────────────────────────
// 사용자 데이터 마이그레이션
//  - 어디서 온 데이터든(localStorage, 클라우드, 백업 파일) 반드시 migrateUserState 를 거칩니다.
//  - 1) schemaVersion 을 확인해 단계별로 올리고(MIGRATIONS)
//  - 2) 값 검증·보정과 계산값 재계산(normalize)을 합니다.
//  - 모르는 필드는 지우지 않고 그대로 둡니다 → 더 새 버전 앱이 저장한 데이터도 잃지 않음.
//
// 데이터 형식을 바꿀 때:
//  1. types.ts 의 CURRENT_SCHEMA_VERSION 을 1 올리고 UserState 를 수정
//  2. 아래 MIGRATIONS 에 "이전 버전 → 새 버전" 함수를 추가 (기존 함수는 절대 수정·삭제 금지)
//  3. normalizeUserState 에 새 필드 검증 추가
// ─────────────────────────────────────────────

import { CHARACTERS, DEFAULT_CHARACTER_ID, ITEMS, STAGES, getItemSafe, isKnownCharacter, isKnownItem, isKnownStage } from "../data/catalog";
import { GENRES } from "./genres";
import { CURRENT_SCHEMA_VERSION, type BookRecord, type Equipped, type Rating, type UserState } from "./types";
import { deriveProgress } from "./unlock";

type Raw = Record<string, unknown>;

export const DEFAULT_PIN = "0000";
const EPOCH = new Date(0).toISOString();
const isStr = (v: unknown): v is string => typeof v === "string";
const isObj = (v: unknown): v is Raw => !!v && typeof v === "object" && !Array.isArray(v);

/** 버전 N 데이터를 N+1 로 바꾸는 함수들. 키 = 원래 버전 */
const MIGRATIONS: Record<number, (s: Raw) => Raw> = {
  // v1 → v2: 멀티 캐릭터·세계관·별사탕·친밀도 필드 추가 (v1 은 `version: 1` 필드만 있었음)
  1: (s) => {
    const { version: _legacyVersion, ...rest } = s;
    return {
      ...rest,
      schemaVersion: 2,
      selectedCharacterId: rest.selectedCharacterId ?? DEFAULT_CHARACTER_ID,
      unlockedCharacterIds: rest.unlockedCharacterIds ?? [],
      unlockedStageIds: rest.unlockedStageIds ?? [],
      starCandies: rest.starCandies ?? 0,
      characterAffinity: rest.characterAffinity ?? {},
    };
  },
};

/** 저장된 데이터의 형식 버전 (schemaVersion 이 없던 첫 버전은 1) */
export function detectSchemaVersion(raw: Raw): number {
  const v = raw.schemaVersion;
  return typeof v === "number" && Number.isInteger(v) && v >= 1 ? v : 1;
}

/** 어떤 형식의 데이터든 현재 UserState 로. 책 목록이 없는 등 형식이 아니면 null */
export function migrateUserState(raw: unknown): UserState | null {
  if (!isObj(raw)) return null;
  let s: Raw = { ...raw };
  let v = detectSchemaVersion(s);
  while (v < CURRENT_SCHEMA_VERSION) {
    const step = MIGRATIONS[v];
    if (!step) return null; // 이 앱이 모르는 옛 형식 (발생하지 않아야 함)
    s = step(s);
    v += 1;
  }
  // v > CURRENT 인 경우(더 새 앱이 저장)는 알고 있는 필드만 보정하고 나머지는 그대로 통과
  return normalizeUserState(s);
}

// ── 검증 & 보정 ─────────────────────────────

const GENRE_IDS = new Set<string>(GENRES.map((g) => g.id));
const STATUSES = new Set(["PENDING", "APPROVED", "REJECTED"]);

function normalizeBook(raw: unknown): BookRecord | null {
  if (!isObj(raw)) return null;
  const b = raw;
  if (!isStr(b.id) || !isStr(b.title) || !GENRE_IDS.has(b.genre as string) || !STATUSES.has(b.status as string)) return null;
  const createdAt = isStr(b.createdAt) ? b.createdAt : new Date().toISOString();
  return {
    ...b, // 모르는 필드 보존
    id: b.id,
    title: b.title.slice(0, 40),
    genre: b.genre as BookRecord["genre"],
    rating: Math.min(5, Math.max(1, Math.round(Number(b.rating) || 3))) as Rating,
    status: b.status as BookRecord["status"],
    createdAt,
    reviewedAt: isStr(b.reviewedAt) ? b.reviewedAt : undefined,
    // updatedAt 이 없던 예전 데이터는 가장 최근 시각으로 채움
    updatedAt: isStr(b.updatedAt) ? b.updatedAt : isStr(b.reviewedAt) ? b.reviewedAt : createdAt,
    deletedAt: isStr(b.deletedAt) ? b.deletedAt : undefined,
    // 사라진 캐릭터여도 기록은 남겨 둠 (계산할 때만 기본 캐릭터로 대체)
    partnerId: isStr(b.partnerId) ? b.partnerId : undefined,
  };
}

const EMPTY_EQUIPPED: Equipped = { background: null, hat: null, face: null, outfit: null, prop: null };

/** 카탈로그 순서대로, 저장된 목록 ∪ 계산된 목록 (한 번 연 것은 닫히지 않음) */
function unionInCatalogOrder(catalogIds: string[], stored: unknown, derived: string[]): string[] {
  const keep = new Set([...(Array.isArray(stored) ? stored.filter(isStr) : []), ...derived]);
  return catalogIds.filter((id) => keep.has(id));
}

/** 현재 버전 형식의 데이터를 검증·보정하고 계산값을 다시 채움 */
export function normalizeUserState(s: Raw): UserState | null {
  if (!Array.isArray(s.books) || !Array.isArray(s.ownedItemIds)) return null;

  const books = s.books.map(normalizeBook).filter((b): b is BookRecord => b !== null);
  const derived = deriveProgress(books);

  const ownedItemIds = unionInCatalogOrder(ITEMS.map((i) => i.id), s.ownedItemIds, derived.itemIds);
  const unlockedCharacterIds = unionInCatalogOrder(CHARACTERS.map((c) => c.id), s.unlockedCharacterIds, derived.characterIds);
  const unlockedStageIds = unionInCatalogOrder(STAGES.map((st) => st.id), s.unlockedStageIds, derived.stageIds);

  // 착용 정보: 모르는 id(삭제된 아이템)는 그대로 두고(화면에서는 안 그림), 갖고 있지 않거나 부위가 틀린 것만 해제
  const equipped: Equipped = { ...EMPTY_EQUIPPED };
  const rawEquipped = isObj(s.equipped) ? s.equipped : {};
  for (const slot of Object.keys(EMPTY_EQUIPPED) as (keyof Equipped)[]) {
    const id = rawEquipped[slot];
    if (!isStr(id)) continue;
    if (!isKnownItem(id)) equipped[slot] = id;
    else if (ownedItemIds.includes(id) && getItemSafe(id)?.slot === slot) equipped[slot] = id;
  }

  // 파트너: 모르는 id 는 그대로 보존(화면은 getCharacterSafe 로 대체), 아직 안 열린 캐릭터면 기본 캐릭터
  let selectedCharacterId = isStr(s.selectedCharacterId) ? s.selectedCharacterId : DEFAULT_CHARACTER_ID;
  if (isKnownCharacter(selectedCharacterId) && !unlockedCharacterIds.includes(selectedCharacterId)) selectedCharacterId = DEFAULT_CHARACTER_ID;

  const { version: _legacy, ...extras } = s; // 모르는 최상위 필드 보존

  return {
    ...extras,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    books,
    ownedItemIds,
    equipped,
    parentPin: isStr(s.parentPin) && /^\d{4}$/.test(s.parentPin) ? s.parentPin : DEFAULT_PIN,
    updatedAt: isStr(s.updatedAt) ? s.updatedAt : EPOCH,
    selectedCharacterId,
    unlockedCharacterIds,
    unlockedStageIds: unlockedStageIds.filter(isKnownStage),
    // 계산값: 저장된 값 대신 항상 승인 기록으로 다시 계산 (기기 간 불일치 방지)
    starCandies: derived.starCandies,
    characterAffinity: derived.characterAffinity,
  } as UserState;
}
