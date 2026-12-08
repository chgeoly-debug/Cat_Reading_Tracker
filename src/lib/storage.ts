import { ITEM_MAP } from "./items";
import type { AppState, BookRecord, Equipped } from "./types";
import { computeStats, findNewlyUnlocked } from "./unlock";

const STORAGE_KEY = "nyang-bookstore:v1";
export const DEFAULT_PIN = "0000";

export function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const EMPTY_EQUIPPED: Equipped = { background: "bg-room", hat: null, face: null, outfit: null, prop: null };

/** 처음 실행 시 샘플 기록 2건 (1건 승인 완료, 1건 승인 대기) */
export function createInitialState(): AppState {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const books: BookRecord[] = [
    {
      id: makeId(),
      title: "신기한 스쿨버스",
      genre: "SCIENCE",
      rating: 5,
      status: "APPROVED",
      createdAt: new Date(now - 2 * day).toISOString(),
      reviewedAt: new Date(now - day).toISOString(),
    },
    {
      id: makeId(),
      title: "어린 왕자",
      genre: "LITERATURE",
      rating: 4,
      status: "PENDING",
      createdAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
    },
  ];
  // 승인된 샘플 기록만큼의 아이템은 이미 보유한 상태로 시작
  const owned = ["bg-room", ...findNewlyUnlocked(["bg-room"], computeStats(books)).map((i) => i.id)];
  return { version: 1, books, ownedItemIds: owned, equipped: { ...EMPTY_EQUIPPED }, parentPin: DEFAULT_PIN };
}

/** 저장된 상태를 읽고, 깨졌거나 없으면 null */
export function loadState(): AppState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<AppState>;
    if (!p || !Array.isArray(p.books) || !Array.isArray(p.ownedItemIds)) return null;

    const ownedIds = p.ownedItemIds.filter((id) => id in ITEM_MAP);
    // 마스터 데이터가 바뀌었을 수 있으니 조건 충족 아이템은 보유 목록에 보정
    const stats = computeStats(p.books);
    const owned = [...new Set(["bg-room", ...ownedIds, ...findNewlyUnlocked(ownedIds, stats).map((i) => i.id)])];

    const equipped: Equipped = { ...EMPTY_EQUIPPED, ...(p.equipped ?? {}) };
    for (const slot of Object.keys(equipped) as (keyof Equipped)[]) {
      const id = equipped[slot];
      if (id && (!owned.includes(id) || ITEM_MAP[id]?.slot !== slot)) equipped[slot] = null;
    }

    return {
      version: 1,
      books: p.books,
      ownedItemIds: owned,
      equipped,
      parentPin: typeof p.parentPin === "string" && /^\d{4}$/.test(p.parentPin) ? p.parentPin : DEFAULT_PIN,
    };
  } catch {
    return null;
  }
}

export function saveState(state: AppState) {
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
