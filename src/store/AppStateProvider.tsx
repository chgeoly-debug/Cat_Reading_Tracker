"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getCharacterSafe, getItemSafe } from "@/data/catalog";
import { mergeStates, sameState, stableStringify } from "@/lib/merge";
import { normalizeUserState } from "@/lib/migrations";
import { clearState, createInitialState, loadState, makeId, saveState } from "@/lib/storage";
import { cloudEnabled, getSupabase } from "@/lib/supabase";
import { pushRemote, subscribeRemote } from "@/lib/cloudSync";
import type { BookRecord, CharacterDefinition, Genre, Rating, ReadingStats, StageDefinition, UserState } from "@/lib/types";
import { computeStats, currentStage, visibleBooks } from "@/lib/unlock";

export type SyncStatus = "local" | "syncing" | "synced" | "offline" | "error";

/** 축하 팝업에 보여줄 새로 열린 것 */
export type Unlock = { kind: "item" | "character" | "stage"; id: string };

interface CloudInfo {
  enabled: boolean;
  email: string | null;
  status: SyncStatus;
}

interface AppStore {
  state: UserState;
  /** 삭제 표시를 뺀, 화면에 보여줄 책 목록 */
  books: BookRecord[];
  stats: ReadingStats;
  /** 지금 함께하는 파트너 (없는 id 면 기본 캐릭터) */
  partner: CharacterDefinition;
  /** 세계관 현재 단계 */
  stage: StageDefinition;
  celebration: Unlock[];
  cloud: CloudInfo;
  addBook: (input: { title: string; genre: Genre; rating: Rating }) => void;
  approveBook: (id: string) => void;
  rejectBook: (id: string) => void;
  resubmitBook: (id: string) => void;
  deleteBook: (id: string) => void;
  toggleEquip: (itemId: string) => void;
  equipMany: (itemIds: string[]) => void;
  selectCharacter: (id: string) => void;
  dismissCelebration: () => void;
  changePin: (pin: string) => void;
  resetAll: () => void;
  importBackup: (incoming: UserState) => void;
  signIn: (email: string, password: string) => Promise<void>;
  /** 가입 확인 메일이 필요하면 needsConfirm: true */
  signUp: (email: string, password: string) => Promise<{ needsConfirm: boolean }>;
  signOut: () => Promise<void>;
  syncNow: () => void;
}

const Ctx = createContext<AppStore | null>(null);
const now = () => new Date().toISOString();

/** Supabase 오류 메시지를 아이/부모가 읽기 쉬운 한국어로 */
function authMessage(msg: string): string {
  if (/invalid login credentials/i.test(msg)) return "이메일 또는 비밀번호가 맞지 않아요.";
  if (/email not confirmed/i.test(msg)) return "가입 확인 메일의 링크를 먼저 눌러 주세요.";
  if (/already registered/i.test(msg)) return "이미 가입된 이메일이에요. 로그인해 주세요.";
  if (/password should be at least/i.test(msg)) return "비밀번호는 6자 이상이어야 해요.";
  if (/invalid email|unable to validate email/i.test(msg)) return "이메일 주소를 확인해 주세요.";
  if (/rate limit|too many/i.test(msg)) return "잠시 후 다시 시도해 주세요.";
  if (/failed to fetch|network|load failed/i.test(msg)) return "인터넷 연결을 확인해 주세요.";
  return msg;
}

/** 이전 → 다음 상태에서 새로 열린 아이템·캐릭터·스테이지 */
function diffUnlocks(prev: UserState, next: UserState): Unlock[] {
  const gained = (kind: Unlock["kind"], a: string[], b: string[]) => {
    const had = new Set(a);
    return b.filter((id) => !had.has(id)).map((id) => ({ kind, id }));
  };
  return [
    ...gained("stage", prev.unlockedStageIds, next.unlockedStageIds),
    ...gained("character", prev.unlockedCharacterIds, next.unlockedCharacterIds),
    ...gained("item", prev.ownedItemIds, next.ownedItemIds),
  ];
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UserState | null>(null);
  const [celebration, setCelebration] = useState<Unlock[]>([]);
  const [session, setSession] = useState<{ userId: string; email: string } | null>(null);
  const [status, setStatus] = useState<SyncStatus>("local");
  const [syncTick, setSyncTick] = useState(0);

  const stateRef = useRef<UserState | null>(null);
  stateRef.current = state;
  /** 클라우드에 있다고 알고 있는 최신 상태 (stableStringify) */
  const remoteJson = useRef<string | null>(null);
  const initialSynced = useRef(false);
  const handledTick = useRef(0);

  // ── 로컬 로드(마이그레이션 포함) & 저장 ───────────
  useEffect(() => {
    setState(loadState() ?? createInitialState());
  }, []);

  useEffect(() => {
    if (state) saveState(state);
  }, [state]);

  /**
   * 모든 상태 변경이 지나는 한 곳: 계산값(해금·별사탕·친밀도)을 다시 채우고,
   * 새로 열린 것이 있으면 축하 팝업에 추가. (이 기기 변경 · 다른 기기 · 백업 모두 동일)
   */
  const commit = useCallback((next: UserState) => {
    const cur = stateRef.current;
    const normalized = normalizeUserState(next as unknown as Record<string, unknown>) ?? next;
    if (cur && sameState(cur, normalized)) return;
    stateRef.current = normalized; // 연속 클릭 시에도 최신 상태 기준으로 계산
    setState(normalized);
    if (cur) {
      const gained = diffUnlocks(cur, normalized);
      if (gained.length) setCelebration((c) => [...c, ...gained.filter((g) => !c.some((x) => x.kind === g.kind && x.id === g.id))]);
    }
  }, []);

  const update = useCallback(
    (fn: (s: UserState) => UserState) => {
      const cur = stateRef.current;
      if (cur) commit(fn(cur));
    },
    [commit],
  );

  // ── 로그인 세션 ─────────────────────────────
  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    const toSession = (s: { user: { id: string; email?: string } } | null) => (s ? { userId: s.user.id, email: s.user.email ?? "" } : null);
    sb.auth.getSession().then(({ data }) => setSession(toSession(data.session)));
    const { data } = sb.auth.onAuthStateChange((_e, s) =>
      setSession((prev) => {
        const next = toSession(s);
        return prev?.userId === next?.userId ? prev : next;
      }),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  // ── 로그인 직후: 클라우드와 병합 + 실시간 구독 ─────
  const loaded = state !== null;
  useEffect(() => {
    const sb = getSupabase();
    if (!sb || !session || !loaded) {
      setStatus("local");
      initialSynced.current = false;
      remoteJson.current = null;
      return;
    }
    let alive = true;
    setStatus("syncing");
    pushRemote(sb, session.userId, stateRef.current!)
      .then((merged) => {
        if (!alive) return;
        remoteJson.current = stableStringify(merged);
        initialSynced.current = true;
        // 동기화 도중 바뀐 로컬 변경도 잃지 않도록 현재 상태와 한 번 더 병합
        commit(mergeStates(stateRef.current!, merged));
        setStatus("synced");
      })
      .catch(() => alive && setStatus(navigator.onLine ? "error" : "offline"));

    const unsubscribe = subscribeRemote(sb, session.userId, (remote) => {
      remoteJson.current = stableStringify(remote);
      const cur = stateRef.current;
      if (cur) commit(mergeStates(cur, remote));
    });
    const onOnline = () => setSyncTick((t) => t + 1);
    window.addEventListener("online", onOnline);
    return () => {
      alive = false;
      unsubscribe();
      window.removeEventListener("online", onOnline);
    };
  }, [session, loaded, commit]);

  // ── 변경 시 0.8초 뒤 클라우드 저장 ─────────────
  useEffect(() => {
    const sb = getSupabase();
    if (!sb || !session || !state) return;
    // 강제 동기화: '지금 동기화' 버튼 / 온라인 복귀 / 첫 동기화 실패 후 재시도
    const forced = syncTick !== handledTick.current;
    if (!forced && (!initialSynced.current || stableStringify(state) === remoteJson.current)) return;

    const timer = setTimeout(() => {
      handledTick.current = syncTick;
      setStatus("syncing");
      pushRemote(sb, session.userId, stateRef.current!)
        .then((merged) => {
          remoteJson.current = stableStringify(merged);
          initialSynced.current = true;
          commit(mergeStates(stateRef.current!, merged));
          setStatus("synced");
        })
        .catch(() => setStatus(navigator.onLine ? "error" : "offline"));
    }, 800);
    return () => clearTimeout(timer);
  }, [state, session, syncTick, commit]);

  // ── 상태 변경 함수 ──────────────────────────
  const setBookStatus = (s: UserState, id: string, status: BookRecord["status"]): UserState => {
    const t = now();
    return {
      ...s,
      books: s.books.map((b) =>
        b.id === id
          ? {
              ...b,
              status,
              reviewedAt: status === "PENDING" ? undefined : t,
              // 승인할 때 함께한 파트너를 기록 → 친밀도·별사탕 계산
              partnerId: status === "APPROVED" ? s.selectedCharacterId : b.partnerId,
              updatedAt: t,
            }
          : b,
      ),
    };
  };

  const store = useMemo<AppStore | null>(() => {
    if (!state) return null;
    const sb = getSupabase();
    const partnerId = state.unlockedCharacterIds.includes(state.selectedCharacterId) ? state.selectedCharacterId : null;
    return {
      state,
      books: visibleBooks(state.books),
      stats: computeStats(state.books),
      partner: getCharacterSafe(partnerId ?? state.selectedCharacterId),
      stage: currentStage(state.unlockedStageIds),
      celebration,
      cloud: { enabled: cloudEnabled, email: session?.email ?? null, status },
      addBook: ({ title, genre, rating }) =>
        update((s) => {
          const t = now();
          return {
            ...s,
            books: [{ id: makeId(), title: title.trim(), genre, rating, status: "PENDING", createdAt: t, updatedAt: t }, ...s.books],
          };
        }),
      approveBook: (id) => update((s) => setBookStatus(s, id, "APPROVED")),
      rejectBook: (id) => update((s) => setBookStatus(s, id, "REJECTED")),
      resubmitBook: (id) =>
        update((s) => {
          const t = now();
          return {
            ...s,
            books: s.books.map((b) => (b.id === id ? { ...b, status: "PENDING", reviewedAt: undefined, createdAt: t, updatedAt: t } : b)),
          };
        }),
      // 실제로 지우지 않고 삭제 표시 → 다른 기기와 병합해도 되살아나지 않음
      deleteBook: (id) =>
        update((s) => {
          const t = now();
          return { ...s, books: s.books.map((b) => (b.id === id ? { ...b, deletedAt: t, updatedAt: t } : b)) };
        }),
      toggleEquip: (itemId) =>
        update((s) => {
          const item = getItemSafe(itemId);
          if (!item || !s.ownedItemIds.includes(itemId)) return s;
          const worn = s.equipped[item.slot] === itemId;
          return { ...s, equipped: { ...s.equipped, [item.slot]: worn ? null : itemId }, updatedAt: now() };
        }),
      equipMany: (ids) =>
        update((s) => {
          const equipped = { ...s.equipped };
          for (const id of ids) {
            const item = getItemSafe(id);
            if (item && s.ownedItemIds.includes(id)) equipped[item.slot] = id;
          }
          return { ...s, equipped, updatedAt: now() };
        }),
      selectCharacter: (id) =>
        update((s) => (s.unlockedCharacterIds.includes(id) && s.selectedCharacterId !== id ? { ...s, selectedCharacterId: id, updatedAt: now() } : s)),
      dismissCelebration: () => setCelebration([]),
      changePin: (pin) => update((s) => ({ ...s, parentPin: pin, updatedAt: now() })),
      resetAll: () => {
        setCelebration([]);
        const fresh = createInitialState();
        if (!session) {
          clearState();
          stateRef.current = fresh;
          setState(fresh);
          return;
        }
        // 로그인 상태: 모든 기록에 삭제 표시를 남겨 다른 기기에서도 초기화되게 함
        const t = now();
        const sampleIds = new Set(fresh.books.map((b) => b.id));
        const tombstones = state.books.filter((b) => !sampleIds.has(b.id)).map((b) => ({ ...b, deletedAt: b.deletedAt ?? t, updatedAt: t }));
        const reset = normalizeUserState({
          ...fresh,
          books: [...fresh.books.map((b) => ({ ...b, updatedAt: t })), ...tombstones],
          updatedAt: t,
        } as unknown as Record<string, unknown>)!;
        stateRef.current = reset;
        setState(reset);
      },
      importBackup: (incoming) => {
        const cur = stateRef.current;
        if (cur) commit(mergeStates(cur, incoming));
      },
      signIn: async (email, password) => {
        if (!sb) throw new Error("클라우드 저장이 설정되지 않았어요.");
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw new Error(authMessage(error.message));
      },
      signUp: async (email, password) => {
        if (!sb) throw new Error("클라우드 저장이 설정되지 않았어요.");
        const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + window.location.pathname } });
        if (error) throw new Error(authMessage(error.message));
        return { needsConfirm: !data.session };
      },
      signOut: async () => {
        // 이 기기의 기록은 그대로 두고 동기화만 멈춤
        await sb?.auth.signOut();
      },
      syncNow: () => setSyncTick((t) => t + 1),
    };
  }, [state, celebration, session, status, update, commit]);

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
