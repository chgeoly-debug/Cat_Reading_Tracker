// ─────────────────────────────────────────────
// 사용자 데이터 마이그레이션
//  - 어디서 온 데이터든(localStorage, 클라우드, 백업 파일) 반드시 migrateWorldState 를 거칩니다.
//  - 1) schemaVersion 을 확인해 단계별로 올리고(MIGRATIONS)
//  - 2) 값 검증·보정과 계산값 재계산(normalize)을 합니다.
//  - 모르는 필드는 지우지 않고 그대로 둡니다 → 더 새 버전 앱이 저장한 데이터도 잃지 않음.
//
// 버전 기록
//  v1 → v2 : 멀티 캐릭터·세계관·별사탕·친밀도 필드 추가
//  v2 → v3 : 《잃어버린 색깔을 찾아서》 가족(World) + 프로필(UserState) 구조.
//            예전 기록 전체가 '첫째' 프로필이 되고, 별사탕·친밀도는 보정 기록으로 그대로 유지
//  v3 → v4 : 메인 + 파트너 캐릭터(buddyCharacterId), 마을 이동(currentRegionId).
//            예전 책은 마을 정보가 없어 마을 퀘스트·보스에는 세지 않음 (다른 보상은 그대로)
//
// 데이터 형식을 바꿀 때:
//  1. lib/types.ts 의 CURRENT_SCHEMA_VERSION 을 1 올리고 타입을 수정
//  2. 아래 MIGRATIONS 에 "이전 버전 → 새 버전" 함수를 추가 (기존 함수는 절대 수정·삭제 금지)
//  3. normalizeProfile / normalizeWorldState 에 새 필드 검증 추가
// ─────────────────────────────────────────────

import {
  AFFINITY_LEVELS,
  CHARACTERS,
  DEFAULT_CHARACTER_ID,
  ITEMS,
  LIBRARY_REGION_ID,
  STAGES,
  getItemSafe,
  getTribeSafe,
  isKnownCharacter,
  isKnownItem,
  isKnownRegion,
  isTribeId,
} from "../data/catalog";
import { GENRES } from "../lib/genres";
import { deriveProfile, deriveWorld } from "../lib/progress";
import {
  CURRENT_SCHEMA_VERSION,
  type BookRecord,
  type Equipped,
  type GiftRecord,
  type InterviewTurn,
  type ProfileType,
  type Rating,
  type SnackRecord,
  type StructuredEssay,
  type TribeId,
  type UserState,
  type WorldState,
} from "../lib/types";

type Raw = Record<string, unknown>;

export const DEFAULT_PIN = "0000";
export const EPOCH = new Date(0).toISOString();
/** 예전(v1·v2) 데이터와 새로 설치한 앱의 첫 프로필이 같은 id → 기기끼리 합쳐도 아이가 둘로 갈라지지 않음 */
export const FIRST_PROFILE_ID = "child-1";
export const LEGACY_WORLD_ID = "world-legacy";
/** 마이그레이션 보정 선물의 보낸 사람 */
export const SYSTEM_SENDER = "system";

const isStr = (v: unknown): v is string => typeof v === "string";
const isObj = (v: unknown): v is Raw => !!v && typeof v === "object" && !Array.isArray(v);
const strList = (v: unknown): string[] => (Array.isArray(v) ? v.filter(isStr) : []);

/** v2 의 파트너 캐릭터 → v3 종족 */
const LEGACY_TRIBE: Record<string, TribeId> = { momo: "cat", "owl-dr-bu": "winged", "dragon-coco": "winged" };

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

  // v2 → v3: 한 사람의 상태 → 가족 세계 안의 '첫째' 프로필
  2: (s) => {
    const {
      schemaVersion: _v,
      parentPin,
      updatedAt,
      books,
      ownedItemIds,
      equipped,
      selectedCharacterId,
      unlockedCharacterIds,
      unlockedStageIds: _oldStages, // 예전 도서관 단계 id 는 새 단계로 다시 계산
      starCandies,
      characterAffinity,
      ...extras // 모르는 최상위 필드는 가족(World) 쪽에 보존
    } = s;
    const sel = isStr(selectedCharacterId) ? selectedCharacterId : DEFAULT_CHARACTER_ID;
    // 예전 버전에서 연 캐릭터는 조건과 상관없이 계속 함께 (v2 는 모모가 항상 열려 있었음)
    const granted = [...new Set([DEFAULT_CHARACTER_ID, ...strList(unlockedCharacterIds)])];
    const at = isStr(updatedAt) ? updatedAt : EPOCH;

    const profile: Raw = {
      schemaVersion: 3,
      worldId: LEGACY_WORLD_ID,
      childProfileId: FIRST_PROFILE_ID,
      profileType: "child",
      name: "첫째",
      selectedTribe: LEGACY_TRIBE[sel] ?? "cat",
      recruitedTribes: [],
      grantedCharacterIds: granted,
      selectedCharacterId: sel,
      books: Array.isArray(books) ? books : [],
      ownedItemIds: ownedItemIds ?? [],
      equipped: equipped ?? {},
      snacks: [],
      createdAt: EPOCH,
      updatedAt: at,
      unlockedCharacterIds: granted,
    };

    // 보정: 새 보상 규칙으로 다시 계산해도 예전 별사탕·친밀도 레벨이 줄지 않도록 (id 고정 → 여러 기기에서 해도 한 번만)
    const basic = normalizeProfile(profile, LEGACY_WORLD_ID);
    const gifts: GiftRecord[] = [];
    if (basic) {
      const now = deriveProfile(basic, { gifts: [], bossDefeats: 0 });
      const oldCandies = typeof starCandies === "number" && Number.isFinite(starCandies) ? Math.floor(starCandies) : 0;
      if (oldCandies > now.starCandies) {
        gifts.push({ id: `migration-v3-candy-${FIRST_PROFILE_ID}`, at: EPOCH, fromProfileId: SYSTEM_SENDER, toProfileId: FIRST_PROFILE_ID, amount: oldCandies - now.starCandies });
      }
      const snacks: SnackRecord[] = [];
      for (const [cid, pts] of Object.entries(isObj(characterAffinity) ? characterAffinity : {})) {
        const oldLevel = Math.min(5, Math.floor((Number(pts) || 0) / 3)); // v2 의 레벨 계산
        if (oldLevel <= 0) continue;
        const need = AFFINITY_LEVELS[oldLevel - 1];
        const have = now.characterAffinity[cid] ?? 0;
        if (have < need) snacks.push({ id: `migration-v3-xp-${cid}`, at: EPOCH, characterId: cid, cost: 0, xp: need - have });
      }
      profile.snacks = snacks;
    }

    return {
      ...extras,
      schemaVersion: 3,
      worldId: LEGACY_WORLD_ID,
      profiles: [profile],
      gifts,
      parentPin,
      createdAt: EPOCH,
      updatedAt: at,
    };
  },

  // v3 → v4: 프로필마다 파트너(없음)와 지금 머무는 마을(도서관) 추가
  3: (s) => ({
    ...s,
    schemaVersion: 4,
    profiles: (Array.isArray(s.profiles) ? s.profiles : []).map((p) =>
      isObj(p) ? { ...p, schemaVersion: 4, buddyCharacterId: p.buddyCharacterId ?? null, currentRegionId: p.currentRegionId ?? LIBRARY_REGION_ID } : p,
    ),
  }),

  // v4 → v5: 책마다 AI 사서 인터뷰·3단 독후감 필드 (예전 책은 인터뷰 없음 = 깊은 생각 보너스 없음)
  4: (s) => ({
    ...s,
    schemaVersion: 5,
    profiles: (Array.isArray(s.profiles) ? s.profiles : []).map((p) =>
      isObj(p)
        ? {
            ...p,
            schemaVersion: 5,
            books: (Array.isArray(p.books) ? p.books : []).map((b) => (isObj(b) ? { ...b, isDeepThoughtCompleted: b.isDeepThoughtCompleted === true } : b)),
          }
        : p,
    ),
  }),
};

/** 저장된 데이터의 형식 버전 (schemaVersion 이 없던 첫 버전은 1) */
export function detectSchemaVersion(raw: Raw): number {
  const v = raw.schemaVersion;
  return typeof v === "number" && Number.isInteger(v) && v >= 1 ? v : 1;
}

/** 어떤 형식의 데이터든 현재 WorldState 로. 형식이 아니면 null */
export function migrateWorldState(raw: unknown): WorldState | null {
  if (!isObj(raw)) return null;
  let s: Raw = { ...raw };
  let v = detectSchemaVersion(s);
  // v1·v2 는 책 목록이 꼭 있어야 냥이 책방 데이터
  if (v < 3 && !Array.isArray(s.books)) return null;
  while (v < CURRENT_SCHEMA_VERSION) {
    const step = MIGRATIONS[v];
    if (!step) return null; // 이 앱이 모르는 옛 형식 (발생하지 않아야 함)
    s = step(s);
    v += 1;
  }
  // v > CURRENT 인 경우(더 새 앱이 저장)는 알고 있는 필드만 보정하고 나머지는 그대로 통과
  return normalizeWorldState(s);
}

// ── 검증 & 보정 ─────────────────────────────

const GENRE_IDS = new Set<string>(GENRES.map((g) => g.id));
const STATUSES = new Set(["PENDING", "APPROVED", "REJECTED"]);

function normalizeBook(raw: unknown): BookRecord | null {
  if (!isObj(raw)) return null;
  const b = raw;
  if (!isStr(b.id) || !isStr(b.title) || !GENRE_IDS.has(b.genre as string) || !STATUSES.has(b.status as string)) return null;
  const createdAt = isStr(b.createdAt) ? b.createdAt : EPOCH;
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
    buddyId: isStr(b.buddyId) ? b.buddyId : undefined,
    regionId: isStr(b.regionId) ? b.regionId : undefined,
    praised: b.praised === true ? true : undefined,
    autoApproved: b.autoApproved === true ? true : undefined,
    ...(() => {
      const interviewHistory = normalizeInterview(b.interviewHistory);
      const structuredEssay = normalizeEssay(b.structuredEssay);
      const tip = clip(b.parentConversationTip, TIP_MAX).trim();
      return {
        interviewHistory,
        structuredEssay,
        // 독후감이 실제로 있을 때만 완주로 인정
        isDeepThoughtCompleted: b.isDeepThoughtCompleted === true && !!structuredEssay,
        parentConversationTip: tip || undefined,
      };
    })(),
  };
}

/** 글자 수 제한 (저장 용량·동기화 보호) */
const ESSAY_PART_MAX = 800;
const INTERVIEW_TEXT_MAX = 500;
const TIP_MAX = 200;
const clip = (v: unknown, max: number) => (isStr(v) ? v.slice(0, max) : "");

function normalizeInterview(raw: unknown): InterviewTurn[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const turns = raw
    .filter(isObj)
    .map((t) => ({ turn: Math.round(Number(t.turn)) || 0, question: clip(t.question, INTERVIEW_TEXT_MAX), answer: clip(t.answer, INTERVIEW_TEXT_MAX) }))
    .filter((t) => t.turn >= 1 && t.turn <= 4 && (t.question || t.answer))
    .slice(0, 4);
  return turns.length ? turns : undefined;
}

function normalizeEssay(raw: unknown): StructuredEssay | undefined {
  if (!isObj(raw)) return undefined;
  const summary = clip(raw.summary, ESSAY_PART_MAX);
  const deepThought = clip(raw.deepThought, ESSAY_PART_MAX);
  const myOpinion = clip(raw.myOpinion, ESSAY_PART_MAX);
  if (!summary && !deepThought && !myOpinion) return undefined;
  const fullText = clip(raw.fullText, ESSAY_PART_MAX * 3 + 10) || [summary, deepThought, myOpinion].filter(Boolean).join("\n\n");
  return { summary, deepThought, myOpinion, fullText };
}

function normalizeSnack(raw: unknown): SnackRecord | null {
  if (!isObj(raw) || !isStr(raw.id) || !isStr(raw.characterId)) return null;
  const cost = Math.max(0, Math.floor(Number(raw.cost) || 0));
  const xp = Math.max(0, Math.floor(Number(raw.xp) || 0));
  return { ...raw, id: raw.id, at: isStr(raw.at) ? raw.at : EPOCH, characterId: raw.characterId, cost, xp };
}

function normalizeGift(raw: unknown): GiftRecord | null {
  if (!isObj(raw) || !isStr(raw.id) || !isStr(raw.fromProfileId) || !isStr(raw.toProfileId)) return null;
  const amount = Math.floor(Number(raw.amount) || 0);
  if (amount <= 0) return null;
  return { ...raw, id: raw.id, at: isStr(raw.at) ? raw.at : EPOCH, fromProfileId: raw.fromProfileId, toProfileId: raw.toProfileId, amount };
}

/** 같은 id 는 하나만 (장부는 한 번 쓰면 바뀌지 않음) */
function uniqueById<T extends { id: string }>(list: T[]): T[] {
  const seen = new Map<string, T>();
  for (const x of list) if (!seen.has(x.id)) seen.set(x.id, x);
  return [...seen.values()].sort((a, b) => a.id.localeCompare(b.id));
}

export const EMPTY_EQUIPPED: Equipped = { background: null, hat: null, face: null, outfit: null, prop: null };

/**
 * 프로필 1명의 기본 필드 검증 (계산값은 아직 비어 있음 → normalizeWorldState 가 채움).
 * childProfileId 가 없으면 null
 */
export function normalizeProfile(s: Raw, worldId: string): UserState | null {
  if (!isStr(s.childProfileId)) return null;
  const books = (Array.isArray(s.books) ? s.books : [])
    .map(normalizeBook)
    .filter((b): b is BookRecord => b !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
  const profileType: ProfileType = s.profileType === "parent" ? "parent" : "child";
  const selectedTribe = isTribeId(s.selectedTribe) ? s.selectedTribe : null;
  const recruitedTribes = [...new Set(strList(s.recruitedTribes).filter(isTribeId))].filter((t) => t !== selectedTribe) as TribeId[];
  const rawEquipped = isObj(s.equipped) ? s.equipped : {};
  const equipped: Equipped = { ...EMPTY_EQUIPPED };
  for (const slot of Object.keys(EMPTY_EQUIPPED) as (keyof Equipped)[]) if (isStr(rawEquipped[slot])) equipped[slot] = rawEquipped[slot] as string;

  return {
    ...s, // 모르는 필드 보존
    schemaVersion: CURRENT_SCHEMA_VERSION,
    worldId,
    childProfileId: s.childProfileId,
    profileType,
    name: (isStr(s.name) && s.name.trim() ? s.name.trim() : profileType === "parent" ? "부모님" : "아이").slice(0, 12),
    selectedTribe,
    recruitedTribes,
    grantedCharacterIds: [...new Set(strList(s.grantedCharacterIds))],
    selectedCharacterId: isStr(s.selectedCharacterId) ? s.selectedCharacterId : DEFAULT_CHARACTER_ID,
    buddyCharacterId: isStr(s.buddyCharacterId) ? s.buddyCharacterId : null,
    currentRegionId: isStr(s.currentRegionId) ? s.currentRegionId : LIBRARY_REGION_ID,
    books,
    equipped,
    snacks: uniqueById((Array.isArray(s.snacks) ? s.snacks : []).map(normalizeSnack).filter((x): x is SnackRecord => x !== null)),
    createdAt: isStr(s.createdAt) ? s.createdAt : EPOCH,
    updatedAt: isStr(s.updatedAt) ? s.updatedAt : EPOCH,
    deletedAt: isStr(s.deletedAt) ? s.deletedAt : undefined,
    ownedItemIds: strList(s.ownedItemIds),
    unlockedCharacterIds: strList(s.unlockedCharacterIds),
    unlockedStageIds: strList(s.unlockedStageIds),
    starCandies: 0,
    characterAffinity: {},
    puzzlePieces: 0,
    ink: 0,
  } as UserState;
}

/** 카탈로그 순서대로, 저장된 목록 ∪ 계산된 목록 (한 번 연 것은 닫히지 않음) */
function unionInCatalogOrder(catalogIds: string[], stored: string[], derived: string[]): string[] {
  const keep = new Set([...stored, ...derived]);
  return catalogIds.filter((id) => keep.has(id));
}

/** 현재 버전 형식의 가족 데이터를 검증·보정하고 계산값을 다시 채움 */
export function normalizeWorldState(s: Raw): WorldState | null {
  if (!Array.isArray(s.profiles)) return null;
  const worldId = isStr(s.worldId) && s.worldId ? s.worldId : LEGACY_WORLD_ID;

  // 프로필: 같은 id 가 두 번 있으면 더 최근에 바뀐 쪽
  const byId = new Map<string, UserState>();
  for (const raw of s.profiles) {
    const p = isObj(raw) ? normalizeProfile(raw, worldId) : null;
    if (!p) continue;
    const cur = byId.get(p.childProfileId);
    if (!cur || p.updatedAt > cur.updatedAt) byId.set(p.childProfileId, p);
  }
  const base = [...byId.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.childProfileId.localeCompare(b.childProfileId));
  const gifts = uniqueById((Array.isArray(s.gifts) ? s.gifts : []).map(normalizeGift).filter((g): g is GiftRecord => g !== null));

  const progress = deriveWorld({ profiles: base, gifts });
  const profiles = base.map((p) => fillDerived(p, progress.profiles[p.childProfileId]));

  return {
    ...s, // 모르는 필드 보존
    schemaVersion: CURRENT_SCHEMA_VERSION,
    worldId,
    profiles,
    gifts,
    parentPin: isStr(s.parentPin) && /^\d{4}$/.test(s.parentPin) ? s.parentPin : DEFAULT_PIN,
    createdAt: isStr(s.createdAt) ? s.createdAt : EPOCH,
    updatedAt: isStr(s.updatedAt) ? s.updatedAt : EPOCH,
  } as WorldState;
}

function fillDerived(p: UserState, pr: ReturnType<typeof deriveProfile>): UserState {
  const ownedItemIds = unionInCatalogOrder(ITEMS.map((i) => i.id), p.ownedItemIds, pr.itemIds);
  const unlockedCharacterIds = unionInCatalogOrder(CHARACTERS.map((c) => c.id), p.unlockedCharacterIds, pr.characterIds);
  const unlockedStageIds = unionInCatalogOrder(STAGES.map((st) => st.id), p.unlockedStageIds, pr.stageIds);

  // 착용 정보: 모르는 id(삭제된 아이템)는 그대로 두고(화면에서는 안 그림), 갖고 있지 않거나 부위가 틀린 것만 해제
  const equipped: Equipped = { ...EMPTY_EQUIPPED };
  for (const slot of Object.keys(EMPTY_EQUIPPED) as (keyof Equipped)[]) {
    const id = p.equipped[slot];
    if (!id) continue;
    if (!isKnownItem(id)) equipped[slot] = id;
    else if (ownedItemIds.includes(id) && getItemSafe(id)?.slot === slot) equipped[slot] = id;
  }

  // 파트너: 모르는 id 는 보존(화면은 대체), 아직 안 열린 캐릭터면 내 종족 대표 → 첫 번째 열린 캐릭터
  let selectedCharacterId = p.selectedCharacterId;
  if (isKnownCharacter(selectedCharacterId) && !unlockedCharacterIds.includes(selectedCharacterId)) {
    const leader = p.selectedTribe ? getTribeSafe(p.selectedTribe).leaderId : DEFAULT_CHARACTER_ID;
    selectedCharacterId = unlockedCharacterIds.includes(leader) ? leader : (unlockedCharacterIds[0] ?? DEFAULT_CHARACTER_ID);
  }

  // 파트너: 모르는 id 는 보존, 잠긴 캐릭터이거나 메인과 같으면 해제
  let buddyCharacterId = p.buddyCharacterId;
  if (buddyCharacterId && isKnownCharacter(buddyCharacterId) && (!unlockedCharacterIds.includes(buddyCharacterId) || buddyCharacterId === selectedCharacterId)) {
    buddyCharacterId = null;
  }
  // 마을: 모르는 id 는 보존(화면은 도서관), 아직 못 가는 마을이면 도서관으로
  const currentRegionId = isKnownRegion(p.currentRegionId) && !pr.regionIds.includes(p.currentRegionId) ? LIBRARY_REGION_ID : p.currentRegionId;

  return {
    ...p,
    ownedItemIds,
    unlockedCharacterIds,
    unlockedStageIds,
    equipped,
    selectedCharacterId,
    buddyCharacterId,
    currentRegionId,
    starCandies: pr.starCandies,
    characterAffinity: pr.characterAffinity,
    puzzlePieces: pr.puzzlePieces,
    ink: pr.ink,
  };
}
