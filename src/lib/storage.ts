import { DEFAULT_CHARACTER_ID } from "../data/catalog";
import { DEFAULT_PIN, detectSchemaVersion, migrateUserState, normalizeUserState } from "./migrations";
import { CURRENT_SCHEMA_VERSION, type BookRecord, type UserState } from "./types";

export { DEFAULT_PIN } from "./migrations";

const STORAGE_KEY = "nyang-bookstore:v1"; // 키 이름은 고정 (버전은 데이터 안의 schemaVersion 으로 관리)

export function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** 처음 실행 시 샘플 기록 2건 (1건 승인 완료, 1건 승인 대기) */
export function createInitialState(): UserState {
  // 고정 시각·id: 여러 기기의 초기 상태가 병합될 때 중복되거나 서로 덮어쓰지 않도록
  const epoch = new Date(0).toISOString();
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
      updatedAt: epoch,
    },
    {
      id: "sample-2",
      title: "어린 왕자",
      genre: "LITERATURE",
      rating: 4,
      status: "PENDING",
      createdAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
      updatedAt: epoch,
    },
  ];
  // 계산값(보유 아이템·캐릭터·스테이지 등)은 normalize 가 채움. 배경 null = 세계관 '냥이 도서관'
  return normalizeUserState({
    schemaVersion: CURRENT_SCHEMA_VERSION,
    books,
    ownedItemIds: [],
    equipped: { background: null, hat: null, face: null, outfit: null, prop: null },
    parentPin: DEFAULT_PIN,
    updatedAt: epoch,
    selectedCharacterId: DEFAULT_CHARACTER_ID,
  })!;
}

/**
 * 저장된 상태를 읽어 현재 형식으로 마이그레이션. 없거나 깨졌으면 null.
 * 옛 형식이면 바꾸기 전 원본을 별도 키에 한 번 보관해 둡니다(되돌릴 수 있도록).
 */
export function loadState(): UserState | null {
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
    const migrated = migrateUserState(parsed);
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

export function saveState(state: UserState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* 저장 공간 부족 등은 무시 */
  }
}

export function clearState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* noop */
  }
}
