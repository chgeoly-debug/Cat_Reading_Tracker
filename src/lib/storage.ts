import { DEFAULT_CHARACTER_ID, LIBRARY_REGION_ID, getTribeSafe } from "../data/catalog";
import {
  DEFAULT_PIN,
  EMPTY_EQUIPPED,
  EPOCH,
  FIRST_PROFILE_ID,
  detectSchemaVersion,
  migrateWorldState,
  normalizeWorldState,
} from "../utils/migration";
import { CURRENT_SCHEMA_VERSION, type BookRecord, type ProfileType, type TribeId, type UserState, type WorldState } from "./types";

export { DEFAULT_PIN } from "../utils/migration";

const STORAGE_KEY = "nyang-bookstore:v1"; // 키 이름은 고정 (버전은 데이터 안의 schemaVersion 으로 관리)
/** 이 기기에서 지금 플레이 중인 프로필 (기기마다 다를 수 있어 동기화하지 않음) */
const ACTIVE_PROFILE_KEY = `${STORAGE_KEY}:active-profile`;

export function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** 새 프로필 (계산값은 normalize 가 채움) */
export function makeProfile(input: {
  id: string;
  worldId: string;
  name: string;
  type: ProfileType;
  tribe: TribeId | null;
  books?: BookRecord[];
  at?: string;
}): UserState {
  const at = input.at ?? new Date().toISOString();
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    worldId: input.worldId,
    childProfileId: input.id,
    profileType: input.type,
    name: input.name,
    selectedTribe: input.tribe,
    recruitedTribes: [],
    grantedCharacterIds: [],
    selectedCharacterId: input.tribe ? getTribeSafe(input.tribe).leaderId : DEFAULT_CHARACTER_ID,
    buddyCharacterId: null,
    currentRegionId: LIBRARY_REGION_ID,
    books: input.books ?? [],
    equipped: { ...EMPTY_EQUIPPED },
    snacks: [],
    createdAt: at,
    updatedAt: at,
    ownedItemIds: [],
    unlockedCharacterIds: [],
    unlockedStageIds: [],
    starCandies: 0,
    characterAffinity: {},
    puzzlePieces: 0,
    ink: 0,
  };
}

/**
 * 처음 실행: '첫째' 프로필 하나(종족은 온보딩에서 고름)와 샘플 기록 2건 (1건 승인 완료, 1건 승인 대기)
 * 고정 id·시각 → 여러 기기의 초기 상태가 병합될 때 중복되거나 서로 덮어쓰지 않음
 */
export function createInitialWorld(): WorldState {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const books: BookRecord[] = [
    {
      id: "sample-1",
      title: "신기한 스쿨버스",
      genre: "SCIENCE",
      rating: 5,
      status: "APPROVED",
      createdAt: new Date(now - 2 * day).toISOString(),
      reviewedAt: new Date(now - day).toISOString(),
      updatedAt: EPOCH,
    },
    {
      id: "sample-2",
      title: "어린 왕자",
      genre: "LITERATURE",
      rating: 4,
      status: "PENDING",
      createdAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
      updatedAt: EPOCH,
    },
  ];
  const worldId = `world-${makeId()}`;
  return normalizeWorldState({
    schemaVersion: CURRENT_SCHEMA_VERSION,
    worldId,
    profiles: [makeProfile({ id: FIRST_PROFILE_ID, worldId, name: "첫째", type: "child", tribe: null, books, at: EPOCH })],
    gifts: [],
    parentPin: DEFAULT_PIN,
    createdAt: EPOCH,
    updatedAt: EPOCH,
  })!;
}

/**
 * 저장된 상태를 읽어 현재 형식으로 마이그레이션. 없거나 깨졌으면 null.
 * 옛 형식이면 바꾸기 전 원본을 별도 키에 한 번 보관해 둡니다(되돌릴 수 있도록).
 */
export function loadWorld(): WorldState | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      const from = detectSchemaVersion(parsed as Record<string, unknown>);
      const backupKey = `${STORAGE_KEY}:before-schema-${from}`;
      if (from < CURRENT_SCHEMA_VERSION && !localStorage.getItem(backupKey)) localStorage.setItem(backupKey, raw);
    }
    const migrated = migrateWorldState(parsed);
    if (!migrated) keepUnreadable(raw);
    return migrated;
  } catch {
    if (raw) keepUnreadable(raw);
    return null;
  }
}

/** 읽을 수 없는 데이터는 새 데이터로 덮어쓰기 전에 따로 보관 (복구용) */
function keepUnreadable(raw: string) {
  try {
    localStorage.setItem(`${STORAGE_KEY}:unreadable-${Date.now()}`, raw);
  } catch {
    /* noop */
  }
}

export function saveWorld(world: WorldState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(world));
  } catch {
    /* 저장 공간 부족 등은 무시 */
  }
}

export function clearWorld() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ACTIVE_PROFILE_KEY);
  } catch {
    /* noop */
  }
}

export function loadActiveProfileId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY);
  } catch {
    return null;
  }
}

export function saveActiveProfileId(id: string) {
  try {
    localStorage.setItem(ACTIVE_PROFILE_KEY, id);
  } catch {
    /* noop */
  }
}
