import { GENRES } from "./genres";
import { ITEM_MAP } from "./items";
import type { AppState, BookRecord, Equipped, Rating } from "./types";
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
  // 승인된 샘플 기록만큼의 아이템은 이미 보유한 상태로 시작
  const owned = ["bg-room", ...findNewlyUnlocked(["bg-room"], computeStats(books)).map((i) => i.id)];
  return { version: 1, books, ownedItemIds: owned, equipped: { ...EMPTY_EQUIPPED }, parentPin: DEFAULT_PIN, updatedAt: epoch };
}

const GENRE_IDS = new Set(GENRES.map((g) => g.id));
const STATUSES = new Set(["PENDING", "APPROVED", "REJECTED"]);
const isStr = (v: unknown): v is string => typeof v === "string";

function normalizeBook(raw: unknown): BookRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const b = raw as Record<string, unknown>;
  if (!isStr(b.id) || !isStr(b.title) || !GENRE_IDS.has(b.genre as never) || !STATUSES.has(b.status as string)) return null;
  const rating = Math.min(5, Math.max(1, Math.round(Number(b.rating) || 3))) as Rating;
  const createdAt = isStr(b.createdAt) ? b.createdAt : new Date().toISOString();
  return {
    id: b.id,
    title: b.title.slice(0, 40),
    genre: b.genre as BookRecord["genre"],
    rating,
    status: b.status as BookRecord["status"],
    createdAt,
    reviewedAt: isStr(b.reviewedAt) ? b.reviewedAt : undefined,
    // 예전 버전 데이터에는 updatedAt 이 없으므로 가장 최근 시각으로 채움
    updatedAt: isStr(b.updatedAt) ? b.updatedAt : isStr(b.reviewedAt) ? b.reviewedAt : createdAt,
    deletedAt: isStr(b.deletedAt) ? b.deletedAt : undefined,
  };
}

/**
 * 어디서 온 데이터든(localStorage, 백업 파일, 클라우드) 검증하고 보정해서 AppState 로 만든다.
 * 형식이 맞지 않으면 null.
 */
export function normalizeState(raw: unknown): AppState | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Partial<Record<keyof AppState, unknown>>;
  if (!Array.isArray(p.books) || !Array.isArray(p.ownedItemIds)) return null;

  const books = p.books.map(normalizeBook).filter((b): b is BookRecord => b !== null);
  const ownedIds = p.ownedItemIds.filter((id): id is string => isStr(id) && id in ITEM_MAP);
  // 마스터 데이터가 바뀌었을 수 있으니 조건 충족 아이템은 보유 목록에 보정
  const stats = computeStats(books);
  const owned = [...new Set(["bg-room", ...ownedIds, ...findNewlyUnlocked(ownedIds, stats).map((i) => i.id)])];

  const equipped: Equipped = { ...EMPTY_EQUIPPED, ...((p.equipped as Partial<Equipped> | undefined) ?? {}) };
  for (const slot of Object.keys(equipped) as (keyof Equipped)[]) {
    const id = equipped[slot];
    if (id && (!owned.includes(id) || ITEM_MAP[id]?.slot !== slot)) equipped[slot] = null;
  }

  return {
    version: 1,
    books,
    ownedItemIds: owned,
    equipped,
    parentPin: isStr(p.parentPin) && /^\d{4}$/.test(p.parentPin) ? p.parentPin : DEFAULT_PIN,
    updatedAt: isStr(p.updatedAt) ? p.updatedAt : new Date(0).toISOString(),
  };
}

/** 저장된 상태를 읽고, 깨졌거나 없으면 null */
export function loadState(): AppState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? normalizeState(JSON.parse(raw)) : null;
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
