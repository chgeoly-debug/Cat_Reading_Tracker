"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { SNACK, getItemSafe, getTribeSafe } from "@/data/catalog";
import { mergeWorlds, sameWorld, stableStringify } from "@/lib/merge";
import { normalizeWorldState } from "@/utils/migration";
import {
  clearWorld,
  createInitialWorld,
  loadActiveProfileId,
  loadWorld,
  makeId,
  makeProfile,
  saveActiveProfileId,
  saveWorld,
} from "@/lib/storage";
import { cloudEnabled, getSupabase } from "@/lib/supabase";
import { pushRemote, subscribeRemote } from "@/lib/cloudSync";
import type {
  InterviewTurn,
  StructuredEssay,
  BookRecord,
  CharacterDefinition,
  Genre,
  ProfileType,
  Rating,
  ReadingStats,
  RegionDefinition,
  StageDefinition,
  TribeId,
  UserState,
  WorldState,
} from "@/lib/types";
import {
  activeProfiles,
  currentStage,
  deriveWorld,
  localDay,
  resolveBuddy,
  resolvePartner,
  resolveRegion,
  rewardedBooks,
  visibleBooks,
  type ProfileProgress,
  type WorldProgress,
} from "@/lib/progress";

/** 🎙️ AI 사서 인터뷰 결과 (기록할 때 책과 함께 저장) */
export interface BookInterview {
  history: InterviewTurn[];
  essay: StructuredEssay;
  parentConversationTip?: string;
}

export type SyncStatus = "local" | "syncing" | "synced" | "offline" | "error";

/** 축하 팝업에 보여줄 새로 열린 것 (프로필별) */
export type Unlock = {
  profileId: string;
  kind: "item" | "character" | "stage" | "recruit" | "map" | "region" | "pieces" | "gift" | "quest" | "townBoss" | "town";
  id: string;
  amount?: number;
  from?: string;
};

interface CloudInfo {
  enabled: boolean;
  email: string | null;
  status: SyncStatus;
}

/** 부모 PIN 을 한 번 입력하면 이 시간 동안은 다시 묻지 않음 */
const PARENT_UNLOCK_MS = 10 * 60 * 1000;

interface AppStore {
  world: WorldState;
  /** 삭제 표시를 뺀 프로필 */
  profiles: UserState[];
  /** 지금 플레이 중인 프로필 */
  profile: UserState;
  progress: ProfileProgress;
  worldProgress: WorldProgress;
  /** 지금 프로필의, 삭제 표시를 뺀 책 */
  books: BookRecord[];
  stats: ReadingStats;
  /** 메인 캐릭터 */
  partner: CharacterDefinition;
  /** 메인 옆의 파트너 캐릭터 (없으면 null) */
  buddy: CharacterDefinition | null;
  /** 지금 머무는 마을 */
  region: RegionDefinition;
  stage: StageDefinition;
  celebration: Unlock[];
  cloud: CloudInfo;
  /** 최근에 PIN 을 입력해 부모 권한이 열려 있는지 */
  isParentUnlocked: () => boolean;
  unlockParent: () => void;
  lockParent: () => void;
  switchProfile: (id: string) => void;
  /** 기록하기. 부모 플레이어 책은 바로 자동 승인 → { rewarded } 는 오늘 보상을 받았는지 */
  addBook: (input: { title: string; genre: Genre; rating: Rating; interview?: BookInterview }) => { autoApproved: boolean; rewarded: boolean };
  approveBook: (profileId: string, bookId: string, praise?: boolean) => void;
  rejectBook: (profileId: string, bookId: string) => void;
  resubmitBook: (bookId: string) => void;
  deleteBook: (bookId: string) => void;
  toggleEquip: (itemId: string) => void;
  equipMany: (itemIds: string[]) => void;
  /** 메인 캐릭터 바꾸기 (지금 파트너를 고르면 서로 자리를 바꿈) */
  selectCharacter: (id: string) => void;
  /** 파트너 고르기 (null = 혼자 읽기). 메인과 같은 캐릭터는 고를 수 없음 */
  selectBuddy: (id: string | null) => void;
  /** 세계 지도에서 마을 이동. 갈 수 없는 마을이면 false */
  travelTo: (regionId: string) => boolean;
  /** 별사탕으로 간식 주기. 별사탕이 모자라면 false */
  feedSnack: () => boolean;
  recruitTribe: (tribe: TribeId) => void;
  /** 지금 프로필(부모)이 아이에게 별사탕 선물 */
  giftCandies: (toProfileId: string, amount: number) => boolean;
  /** 지금 프로필의 온보딩 완료 (이름 + 종족) */
  setupProfile: (name: string, tribe: TribeId) => void;
  addProfile: (input: { name: string; type: ProfileType; tribe: TribeId }) => string;
  renameProfile: (id: string, name: string) => void;
  deleteProfile: (id: string) => void;
  dismissCelebration: () => void;
  changePin: (pin: string) => void;
  resetAll: () => void;
  importBackup: (incoming: WorldState) => void;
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

/** 이전 → 다음 상태에서 새로 열린 것 (이 기기 변경 · 다른 기기 · 백업 모두 같은 규칙) */
function diffUnlocks(prev: WorldState, next: WorldState): Unlock[] {
  const before = deriveWorld(prev);
  const after = deriveWorld(next);
  const out: Unlock[] = [];
  for (const p of activeProfiles(next)) {
    const old = prev.profiles.find((x) => x.childProfileId === p.childProfileId);
    if (!old) continue; // 새로 만든 프로필은 처음 열린 것들을 축하하지 않음
    const a = before.profiles[p.childProfileId];
    const b = after.profiles[p.childProfileId];
    const profileId = p.childProfileId;
    const gained = (kind: Unlock["kind"], had: string[], now: string[]) => {
      const s = new Set(had);
      now.filter((id) => !s.has(id)).forEach((id) => out.push({ profileId, kind, id }));
    };
    gained("stage", old.unlockedStageIds, p.unlockedStageIds);
    gained("character", old.unlockedCharacterIds, p.unlockedCharacterIds);
    gained("item", old.ownedItemIds, p.ownedItemIds);
    if (b.puzzlePieces > a.puzzlePieces) out.push({ profileId, kind: "pieces", id: "pieces", amount: b.puzzlePieces - a.puzzlePieces });
    if (b.recruitAvailable > a.recruitAvailable) out.push({ profileId, kind: "recruit", id: "recruit" });
    if (b.mapOpen && !a.mapOpen) out.push({ profileId, kind: "map", id: "map" });
    gained("quest", a.ctx.questsDone, b.ctx.questsDone);
    gained("townBoss", a.ctx.townBossesDefeated, b.ctx.townBossesDefeated);
    // 지도가 열리는 순간 함께 열린 마을은 '세계 지도' 카드가 알려 줌
    if (a.mapOpen) gained("town", a.regionIds, b.regionIds);
    // 지도가 열린 뒤에만 다른 지역 복원을 알림 (지도가 열리는 순간 이미 모인 먹물만큼 한 번에 보여줌)
    if (b.mapOpen) {
      for (const [rid, lv] of Object.entries(b.regionLevels)) {
        const before = a.mapOpen ? (a.regionLevels[rid] ?? 0) : 0;
        if (rid !== "region-library" && lv > before) out.push({ profileId, kind: "region", id: rid, amount: lv });
      }
    }
  }
  const oldGifts = new Set(prev.gifts.map((g) => g.id));
  for (const g of next.gifts) {
    if (oldGifts.has(g.id) || g.fromProfileId === "system") continue;
    const from = next.profiles.find((p) => p.childProfileId === g.fromProfileId)?.name;
    out.push({ profileId: g.toProfileId, kind: "gift", id: g.id, amount: g.amount, from });
  }
  return out;
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [world, setWorld] = useState<WorldState | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [celebrations, setCelebrations] = useState<Unlock[]>([]);
  const [session, setSession] = useState<{ userId: string; email: string } | null>(null);
  const [status, setStatus] = useState<SyncStatus>("local");
  const [syncTick, setSyncTick] = useState(0);
  const parentUntil = useRef(0);

  const worldRef = useRef<WorldState | null>(null);
  worldRef.current = world;
  /** 클라우드에 있다고 알고 있는 최신 상태 (stableStringify) */
  const remoteJson = useRef<string | null>(null);
  const initialSynced = useRef(false);
  const handledTick = useRef(0);

  // ── 로컬 로드(마이그레이션 포함) & 저장 ───────────
  useEffect(() => {
    setWorld(loadWorld() ?? createInitialWorld());
    setActiveId(loadActiveProfileId());
  }, []);

  useEffect(() => {
    if (world) saveWorld(world);
  }, [world]);

  /**
   * 모든 상태 변경이 지나는 한 곳: 계산값(해금·별사탕·친밀도)을 다시 채우고,
   * 새로 열린 것이 있으면 그 프로필의 축하 팝업에 추가.
   */
  const commit = useCallback((next: WorldState) => {
    const cur = worldRef.current;
    const normalized = normalizeWorldState(next as unknown as Record<string, unknown>) ?? next;
    if (cur && sameWorld(cur, normalized)) return;
    worldRef.current = normalized; // 연속 클릭 시에도 최신 상태 기준으로 계산
    setWorld(normalized);
    if (cur) {
      const gained = diffUnlocks(cur, normalized);
      if (gained.length)
        setCelebrations((c) => [...c, ...gained.filter((g) => !c.some((x) => x.profileId === g.profileId && x.kind === g.kind && x.id === g.id))]);
    }
  }, []);

  const update = useCallback(
    (fn: (w: WorldState) => WorldState) => {
      const cur = worldRef.current;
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
  const loaded = world !== null;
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
    pushRemote(sb, session.userId, worldRef.current!)
      .then((merged) => {
        if (!alive) return;
        remoteJson.current = stableStringify(merged);
        initialSynced.current = true;
        // 동기화 도중 바뀐 로컬 변경도 잃지 않도록 현재 상태와 한 번 더 병합
        commit(mergeWorlds(worldRef.current!, merged));
        setStatus("synced");
      })
      .catch(() => alive && setStatus(navigator.onLine ? "error" : "offline"));

    const unsubscribe = subscribeRemote(sb, session.userId, (remote) => {
      remoteJson.current = stableStringify(remote);
      const cur = worldRef.current;
      if (cur) commit(mergeWorlds(cur, remote));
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
    if (!sb || !session || !world) return;
    // 강제 동기화: '지금 동기화' 버튼 / 온라인 복귀 / 첫 동기화 실패 후 재시도
    const forced = syncTick !== handledTick.current;
    if (!forced && (!initialSynced.current || stableStringify(world) === remoteJson.current)) return;

    const timer = setTimeout(() => {
      handledTick.current = syncTick;
      setStatus("syncing");
      pushRemote(sb, session.userId, worldRef.current!)
        .then((merged) => {
          remoteJson.current = stableStringify(merged);
          initialSynced.current = true;
          commit(mergeWorlds(worldRef.current!, merged));
          setStatus("synced");
        })
        .catch(() => setStatus(navigator.onLine ? "error" : "offline"));
    }, 800);
    return () => clearTimeout(timer);
  }, [world, session, syncTick, commit]);

  // ── 상태 변경 도우미 ─────────────────────────
  const live = world ? activeProfiles(world) : [];
  const profile = live.find((p) => p.childProfileId === activeId) ?? live[0] ?? null;
  const profileId = profile?.childProfileId ?? null;

  /** 프로필 하나만 바꾸기 */
  const updateProfile = useCallback(
    (id: string, fn: (p: UserState, w: WorldState) => UserState) =>
      update((w) => ({ ...w, profiles: w.profiles.map((p) => (p.childProfileId === id ? fn(p, w) : p)) })),
    [update],
  );

  const store = useMemo<AppStore | null>(() => {
    if (!world || !profile || !profileId) return null;
    const sb = getSupabase();
    const worldProgress = deriveWorld(world);
    const progress = worldProgress.profiles[profileId];
    const touch = (p: UserState): UserState => ({ ...p, updatedAt: now() });
    const switchTo = (id: string) => {
      setActiveId(id);
      saveActiveProfileId(id);
    };
    /** 지금 함께 읽는 메인 · 파트너 · 마을 (책을 기록할 때 같이 저장 → 보상 계산) */
    const readingWith = (p: UserState) => ({ partnerId: resolvePartner(p).id, buddyId: resolveBuddy(p)?.id, regionId: resolveRegion(p).id });
    const setBookStatus = (id: string, bookId: string, status: BookRecord["status"], praise = false) =>
      updateProfile(id, (p) => {
        const t = now();
        const withNow = readingWith(p);
        return {
          ...p,
          books: p.books.map((b) =>
            b.id === bookId
              ? {
                  ...b,
                  status,
                  reviewedAt: status === "PENDING" ? undefined : t,
                  // 기록할 때 함께한 캐릭터·마을을 그대로 씀. 예전(기록 때 저장 안 된) 책만 승인 시점 값으로 채움
                  ...(status === "APPROVED" && !b.partnerId ? withNow : {}),
                  praised: status === "APPROVED" && praise ? true : undefined,
                  updatedAt: t,
                }
              : b,
          ),
        };
      });

    return {
      world,
      profiles: live,
      profile,
      progress,
      worldProgress,
      books: visibleBooks(profile.books),
      stats: progress.stats,
      partner: resolvePartner(profile),
      buddy: resolveBuddy(profile),
      region: resolveRegion(profile),
      stage: currentStage(profile.unlockedStageIds),
      celebration: celebrations.filter((c) => c.profileId === profileId),
      cloud: { enabled: cloudEnabled, email: session?.email ?? null, status },
      isParentUnlocked: () => Date.now() < parentUntil.current,
      unlockParent: () => {
        parentUntil.current = Date.now() + PARENT_UNLOCK_MS;
      },
      lockParent: () => {
        parentUntil.current = 0;
      },
      switchProfile: (id) => {
        if (live.some((p) => p.childProfileId === id)) switchTo(id);
      },
      addBook: ({ title, genre, rating, interview }) => {
        const isParent = profile.profileType === "parent";
        const t = now();
        // 부모 플레이어: 오늘 이미 보상받은 책이 있으면 기록만 (자동 승인)
        const rewardedToday = isParent && rewardedBooks(profile).some((b) => localDay(b.reviewedAt ?? b.createdAt) === localDay(t));
        updateProfile(profileId, (p) => ({
          ...p,
          books: [
            {
              id: makeId(),
              title: title.trim(),
              genre,
              rating,
              status: isParent ? "APPROVED" : "PENDING",
              createdAt: t,
              updatedAt: t,
              ...readingWith(p),
              ...(isParent ? { reviewedAt: t, autoApproved: true } : {}),
              ...(interview
                ? {
                    interviewHistory: interview.history,
                    structuredEssay: interview.essay,
                    // 질문 3개에 모두 답하고 독후감까지 냈을 때만 🧠 깊은 생각 보너스
                    isDeepThoughtCompleted: interview.history.filter((h) => h.answer.trim()).length >= 3,
                    parentConversationTip: interview.parentConversationTip || undefined,
                  }
                : {}),
            },
            ...p.books,
          ],
        }));
        return { autoApproved: isParent, rewarded: isParent && !rewardedToday };
      },
      approveBook: (id, bookId, praise) => setBookStatus(id, bookId, "APPROVED", praise),
      rejectBook: (id, bookId) => setBookStatus(id, bookId, "REJECTED"),
      resubmitBook: (bookId) =>
        updateProfile(profileId, (p) => {
          const t = now();
          return { ...p, books: p.books.map((b) => (b.id === bookId ? { ...b, status: "PENDING", reviewedAt: undefined, createdAt: t, updatedAt: t } : b)) };
        }),
      // 실제로 지우지 않고 삭제 표시 → 다른 기기와 병합해도 되살아나지 않음
      deleteBook: (bookId) =>
        updateProfile(profileId, (p) => {
          const t = now();
          return { ...p, books: p.books.map((b) => (b.id === bookId ? { ...b, deletedAt: t, updatedAt: t } : b)) };
        }),
      toggleEquip: (itemId) =>
        updateProfile(profileId, (p) => {
          const item = getItemSafe(itemId);
          if (!item || !p.ownedItemIds.includes(itemId)) return p;
          const worn = p.equipped[item.slot] === itemId;
          return touch({ ...p, equipped: { ...p.equipped, [item.slot]: worn ? null : itemId } });
        }),
      equipMany: (ids) =>
        updateProfile(profileId, (p) => {
          const equipped = { ...p.equipped };
          for (const id of ids) {
            const item = getItemSafe(id);
            if (item && p.ownedItemIds.includes(id)) equipped[item.slot] = id;
          }
          return touch({ ...p, equipped });
        }),
      selectCharacter: (id) =>
        updateProfile(profileId, (p) => {
          const main = resolvePartner(p).id;
          if (!p.unlockedCharacterIds.includes(id) || main === id) return p;
          // 파트너를 메인으로 고르면 원래 메인이 파트너 자리로
          const buddyCharacterId = resolveBuddy(p)?.id === id ? main : p.buddyCharacterId;
          return touch({ ...p, selectedCharacterId: id, buddyCharacterId });
        }),
      selectBuddy: (id) =>
        updateProfile(profileId, (p) => {
          if (id !== null && (!p.unlockedCharacterIds.includes(id) || id === resolvePartner(p).id)) return p;
          return (resolveBuddy(p)?.id ?? null) === id ? p : touch({ ...p, buddyCharacterId: id });
        }),
      travelTo: (regionId) => {
        if (!progress.regionIds.includes(regionId)) return false;
        updateProfile(profileId, (p) => (p.currentRegionId === regionId ? p : touch({ ...p, currentRegionId: regionId })));
        return true;
      },
      feedSnack: () => {
        if (progress.starCandies < SNACK.cost) return false;
        const characterId = resolvePartner(profile).id;
        updateProfile(profileId, (p) => ({ ...p, snacks: [...p.snacks, { id: makeId(), at: now(), characterId, cost: SNACK.cost, xp: SNACK.xp }] }));
        return true;
      },
      recruitTribe: (tribe) =>
        updateProfile(profileId, (p, w) => {
          const pr = deriveWorld(w).profiles[p.childProfileId];
          if (!pr.recruitAvailable || !pr.recruitableTribes.includes(tribe)) return p;
          // 새로 온 동물 사서는 메인 옆 파트너 자리로
          return touch({ ...p, recruitedTribes: [...p.recruitedTribes, tribe], buddyCharacterId: getTribeSafe(tribe).leaderId });
        }),
      giftCandies: (toId, amount) => {
        const n = Math.floor(amount);
        if (profile.profileType !== "parent" || n <= 0 || n > progress.starCandies || !live.some((p) => p.childProfileId === toId)) return false;
        update((w) => ({ ...w, gifts: [...w.gifts, { id: makeId(), at: now(), fromProfileId: profileId, toProfileId: toId, amount: n }] }));
        return true;
      },
      setupProfile: (name, tribe) =>
        updateProfile(profileId, (p) =>
          touch({ ...p, name: name.trim() || p.name, selectedTribe: tribe, recruitedTribes: p.recruitedTribes.filter((t) => t !== tribe), selectedCharacterId: getTribeSafe(tribe).leaderId, buddyCharacterId: null }),
        ),
      addProfile: ({ name, type, tribe }) => {
        const id = `${type}-${makeId()}`;
        update((w) => ({ ...w, profiles: [...w.profiles, makeProfile({ id, worldId: w.worldId, name: name.trim() || (type === "parent" ? "부모님" : "아이"), type, tribe })] }));
        switchTo(id);
        return id;
      },
      renameProfile: (id, name) => updateProfile(id, (p) => (name.trim() && name.trim() !== p.name ? touch({ ...p, name: name.trim().slice(0, 12) }) : p)),
      deleteProfile: (id) => {
        if (live.length <= 1) return;
        const t = now();
        updateProfile(id, (p) => ({ ...p, deletedAt: t, updatedAt: t }));
        if (id === profileId) switchTo(live.find((p) => p.childProfileId !== id)!.childProfileId);
      },
      dismissCelebration: () => setCelebrations((c) => c.filter((x) => x.profileId !== profileId)),
      changePin: (pin) => update((w) => ({ ...w, parentPin: pin, updatedAt: now() })),
      resetAll: () => {
        setCelebrations([]);
        const fresh = createInitialWorld();
        if (!session) {
          clearWorld();
          worldRef.current = fresh;
          setWorld(fresh);
          setActiveId(null);
          return;
        }
        // 로그인 상태: 모든 프로필에 삭제 표시를 남기고 새 '첫째' 를 만들어 다른 기기에서도 초기화되게 함
        const t = now();
        const newId = `child-${makeId()}`;
        const first = { ...fresh.profiles[0], childProfileId: newId, worldId: world.worldId, createdAt: t, updatedAt: t };
        const reset = normalizeWorldState({
          ...world,
          profiles: [...world.profiles.map((p) => ({ ...p, deletedAt: p.deletedAt ?? t, updatedAt: t })), first],
          parentPin: fresh.parentPin,
          updatedAt: t,
        } as unknown as Record<string, unknown>)!;
        worldRef.current = reset;
        setWorld(reset);
        switchTo(newId);
      },
      importBackup: (incoming) => {
        const cur = worldRef.current;
        if (cur) commit(mergeWorlds(cur, incoming));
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
    // live/profile 은 world·activeId 에서 계산되는 값이라 의존성에 따로 넣지 않음
  }, [world, activeId, celebrations, session, status, update, updateProfile, commit]);

  if (!store) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#FDECD8] text-orange-600">
        <span className="font-display animate-pulse text-lg">✨ 별빛 도서관 여는 중…</span>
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
