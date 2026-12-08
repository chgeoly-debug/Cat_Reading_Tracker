"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ITEM_MAP } from "@/lib/items";
import { clearState, createInitialState, loadState, makeId, saveState } from "@/lib/storage";
import type { AppState, BookRecord, Genre, Rating, ReadingStats } from "@/lib/types";
import { computeStats, findNewlyUnlocked } from "@/lib/unlock";

interface AppStore {
  state: AppState;
  stats: ReadingStats;
  /** 축하 모달에 보여줄 새로 해금된 아이템 id 목록 */
  celebration: string[];
  addBook: (input: { title: string; genre: Genre; rating: Rating }) => void;
  approveBook: (id: string) => void;
  rejectBook: (id: string) => void;
  resubmitBook: (id: string) => void;
  deleteBook: (id: string) => void;
  toggleEquip: (itemId: string) => void;
  equipMany: (itemIds: string[]) => void;
  dismissCelebration: () => void;
  changePin: (pin: string) => void;
  resetAll: () => void;
}

const Ctx = createContext<AppStore | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);
  const [celebration, setCelebration] = useState<string[]>([]);
  const stateRef = useRef<AppState | null>(null);
  stateRef.current = state;

  // 클라이언트에서만 localStorage 로드 (SSR 하이드레이션 불일치 방지)
  useEffect(() => {
    setState(loadState() ?? createInitialState());
  }, []);

  useEffect(() => {
    if (state) saveState(state);
  }, [state]);

  const update = useCallback((fn: (s: AppState) => AppState) => {
    setState((s) => (s ? fn(s) : s));
  }, []);

  const setBookStatus = (books: BookRecord[], id: string, status: BookRecord["status"]) =>
    books.map((b) => (b.id === id ? { ...b, status, reviewedAt: status === "PENDING" ? undefined : new Date().toISOString() } : b));

  const approveBook = useCallback((id: string) => {
    const cur = stateRef.current;
    if (!cur) return;
    const books = setBookStatus(cur.books, id, "APPROVED");
    const unlocked = findNewlyUnlocked(cur.ownedItemIds, computeStats(books)).map((i) => i.id);
    const next = { ...cur, books, ownedItemIds: [...cur.ownedItemIds, ...unlocked] };
    stateRef.current = next; // 연속 클릭 시에도 최신 상태 기준으로 계산
    setState(next);
    if (unlocked.length) setCelebration((c) => [...c, ...unlocked]);
  }, []);

  const store = useMemo<AppStore | null>(() => {
    if (!state) return null;
    return {
      state,
      stats: computeStats(state.books),
      celebration,
      addBook: ({ title, genre, rating }) =>
        update((s) => ({
          ...s,
          books: [{ id: makeId(), title: title.trim(), genre, rating, status: "PENDING", createdAt: new Date().toISOString() }, ...s.books],
        })),
      approveBook,
      rejectBook: (id) => update((s) => ({ ...s, books: setBookStatus(s.books, id, "REJECTED") })),
      resubmitBook: (id) =>
        update((s) => ({
          ...s,
          books: s.books.map((b) => (b.id === id ? { ...b, status: "PENDING", reviewedAt: undefined, createdAt: new Date().toISOString() } : b)),
        })),
      deleteBook: (id) => update((s) => ({ ...s, books: s.books.filter((b) => b.id !== id) })),
      toggleEquip: (itemId) =>
        update((s) => {
          const item = ITEM_MAP[itemId];
          if (!item || !s.ownedItemIds.includes(itemId)) return s;
          const worn = s.equipped[item.slot] === itemId;
          return { ...s, equipped: { ...s.equipped, [item.slot]: worn ? null : itemId } };
        }),
      equipMany: (ids) =>
        update((s) => {
          const equipped = { ...s.equipped };
          for (const id of ids) if (ITEM_MAP[id] && s.ownedItemIds.includes(id)) equipped[ITEM_MAP[id].slot] = id;
          return { ...s, equipped };
        }),
      dismissCelebration: () => setCelebration([]),
      changePin: (pin) => update((s) => ({ ...s, parentPin: pin })),
      resetAll: () => {
        clearState();
        setCelebration([]);
        setState(createInitialState());
      },
    };
  }, [state, celebration, update, approveBook]);

  if (!store) {
    return (
      <div className="flex h-dvh items-center justify-center bg-amber-50 text-amber-700">
        <span className="animate-pulse text-lg font-bold">🐾 냥이 책방 여는 중…</span>
      </div>
    );
  }
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useAppState(): AppStore {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAppState must be used inside <AppStateProvider>");
  return ctx;
}
