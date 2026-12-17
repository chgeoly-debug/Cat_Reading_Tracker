// ─────────────────────────────────────────────
// 진행 계산 (진실의 원천)
//  보상·해금은 저장값이 아니라 항상 "승인된 책 + 간식/선물 장부"로 다시 계산합니다.
//  → 기기 간 병합, 콘텐츠 추가, 규칙 변경이 있어도 기존 사용자에게 자동 반영.
// ─────────────────────────────────────────────

import {
  AFFINITY_LEVELS,
  CANDY_PER_BOOK,
  DEEP_THOUGHT_BONUS,
  CAT_CANDY_BONUS,
  CAT_XP_BONUS,
  CHARACTERS,
  DEFAULT_CHARACTER_ID,
  ITEMS,
  LIBRARY_REGION_ID,
  PARENT_DAILY_REWARD_LIMIT,
  PIECES_PER_PUZZLE,
  PRAISE_BONUS,
  PUZZLES,
  QUESTS,
  RECRUIT_MILESTONES,
  REGIONS,
  STAGES,
  TOWN_BOSSES,
  TRIBES,
  WORLD_MAP_CONDITION,
  XP_PER_BOOK,
  bossForWeek,
  getCharacterSafe,
  getPuzzleSafe,
  getRegionSafe,
  getTribeSafe,
  isKnownCharacter,
  isKnownRegion,
  questsOf,
  townBossOf,
} from "../data/catalog";
import { GENRE_META } from "./genres";
import type {
  BookRecord,
  BossDefinition,
  CharacterDefinition,
  GiftRecord,
  ItemDef,
  PassiveDefinition,
  QuestDefinition,
  ReadingStats,
  RegionDefinition,
  StageDefinition,
  TownBossDefinition,
  TribeId,
  UnlockCondition,
  UserState,
  WorldState,
} from "./types";

// ── 책 ─────────────────────────────────────

/** 삭제 표시가 없는 책 (화면에 보여줄 책) */
export function visibleBooks(books: BookRecord[]): BookRecord[] {
  return books.filter((b) => !b.deletedAt);
}

const isApproved = (b: BookRecord) => b.status === "APPROVED" && !b.deletedAt;
const reviewTime = (b: BookRecord) => b.reviewedAt ?? b.createdAt;

const pad = (n: number) => String(n).padStart(2, "0");
/** 이 기기 시간대 기준 날짜 (YYYY-MM-DD) */
export function localDay(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** 그 주 월요일 0시 (이 기기 시간대) */
export function weekStart(at: string | Date): Date {
  const d = new Date(typeof at === "string" ? new Date(at) : at);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}
export const weekKey = (at: string | Date) => localDay(weekStart(at));
/** 1970-01-05(월) 기준 몇 번째 주인지 (보스 순환용) */
export const weekIndex = (at: string | Date) => Math.round((weekStart(at).getTime() - new Date(1970, 0, 5).getTime()) / (7 * 86400000));

/**
 * 보상받는 책: 아이 = 승인된 책 전부, 부모 = 하루 첫 권(PARENT_DAILY_REWARD_LIMIT)만.
 * 부모 책은 기록하자마자 자동 승인되지만 보상은 하루 1권으로 제한됩니다.
 */
export function rewardedBooks(profile: Pick<UserState, "books" | "profileType">): BookRecord[] {
  const approved = profile.books.filter(isApproved).sort((a, b) => reviewTime(a).localeCompare(reviewTime(b)) || a.id.localeCompare(b.id));
  if (profile.profileType !== "parent") return approved;
  const perDay = new Map<string, number>();
  return approved.filter((b) => {
    const day = localDay(reviewTime(b));
    const n = perDay.get(day) ?? 0;
    perDay.set(day, n + 1);
    return n < PARENT_DAILY_REWARD_LIMIT;
  });
}

export function computeStats(books: BookRecord[]): ReadingStats {
  const stats: ReadingStats = { total: 0, byGenre: { SCIENCE: 0, LITERATURE: 0, HISTORY: 0, ART: 0, ETC: 0 } };
  for (const b of books) {
    stats.total += 1;
    stats.byGenre[b.genre] += 1;
  }
  return stats;
}

// ── 해금 조건 ───────────────────────────────

export interface ConditionContext {
  stats: ReadingStats;
  puzzlePieces: number;
  bossDefeats: number;
  /** 마을별, 그 마을에 머무는 동안 보상받은 책 수 */
  regionBooks: Record<string, number>;
  questsDone: string[];
  /** 정화한 마을 보스의 마을 id */
  townBossesDefeated: string[];
}

/** 조건 진행도 (current 는 target 을 넘지 않음). TRIBE 는 캐릭터 쪽에서 따로 판단 */
export function getProgress(cond: UnlockCondition, ctx: ConditionContext): { current: number; target: number } {
  switch (cond.type) {
    case "FREE":
      return { current: 0, target: 0 };
    case "TOTAL":
      return { current: Math.min(ctx.stats.total, cond.count), target: cond.count };
    case "GENRE":
      return { current: Math.min(ctx.stats.byGenre[cond.genre], cond.count), target: cond.count };
    case "PUZZLE": {
      const idx = PUZZLES.findIndex((p) => p.id === cond.puzzleId);
      if (idx < 0) return { current: 0, target: 1 };
      return { current: clamp(ctx.puzzlePieces - idx * PIECES_PER_PUZZLE, 0, PIECES_PER_PUZZLE), target: PIECES_PER_PUZZLE };
    }
    case "BOSS":
      return { current: Math.min(ctx.bossDefeats, cond.order), target: cond.order };
    case "REGION":
      return { current: Math.min(ctx.regionBooks[cond.regionId] ?? 0, cond.count), target: cond.count };
    case "QUEST":
      return { current: ctx.questsDone.includes(cond.questId) ? 1 : 0, target: 1 };
    case "TOWN_BOSS":
      return { current: ctx.townBossesDefeated.includes(cond.regionId) ? 1 : 0, target: 1 };
    case "TRIBE":
    case "NEVER":
      return { current: 0, target: 1 };
  }
}

export function meetsCondition(cond: UnlockCondition, ctx: ConditionContext): boolean {
  const { current, target } = getProgress(cond, ctx);
  return current >= target;
}

export function conditionLabel(cond: UnlockCondition): string {
  switch (cond.type) {
    case "FREE":
      return "처음부터 함께";
    case "TOTAL":
      return `책 ${cond.count}권 읽기`;
    case "GENRE":
      return `${GENRE_META[cond.genre].short} 책 ${cond.count}권 읽기`;
    case "TRIBE":
      return "종족 합류";
    case "PUZZLE":
      return `비밀 퍼즐 '${getPuzzleSafe(cond.puzzleId)?.name ?? "?"}' 완성`;
    case "BOSS":
      return `주간 보스 ${cond.order}번째 정화`;
    case "REGION":
      return `${getRegionSafe(cond.regionId).name}에서 책 ${cond.count}권`;
    case "QUEST":
      return `퀘스트 '${QUESTS.find((q) => q.id === cond.questId)?.name ?? "?"}' 완료`;
    case "TOWN_BOSS": {
      const b = townBossOf(cond.regionId);
      return b ? `${getRegionSafe(cond.regionId).name} 보스 '${b.name}' 정화` : "마을 보스 정화";
    }
    case "NEVER":
      return "지금은 얻을 수 없어요";
  }
}

/** 진행도 단위 (권 · 조각 · 번) */
export function conditionUnit(cond: UnlockCondition): string {
  return cond.type === "PUZZLE" ? "조각" : cond.type === "BOSS" ? "번" : cond.type === "QUEST" || cond.type === "TOWN_BOSS" ? "" : "권";
}

/** 이 조건이 특정 마을에서만 채울 수 있는 것이면 그 마을 id */
export function conditionRegion(cond: UnlockCondition): string | null {
  if (cond.type === "REGION" || cond.type === "TOWN_BOSS") return cond.regionId;
  if (cond.type === "QUEST") return QUESTS.find((q) => q.id === cond.questId)?.regionId ?? null;
  return null;
}

/** 파트너 패시브가 이 분야 책에서 발동하는지 */
export const passiveApplies = (p: PassiveDefinition, genre: BookRecord["genre"]) => !p.genres || p.genres.includes(genre);

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

// ── 친밀도 ─────────────────────────────────

/** XP → 레벨 (0~5) */
export function affinityLevel(xp: number): number {
  return AFFINITY_LEVELS.filter((t) => xp >= t).length;
}
/** 다음 레벨까지 { 지금 레벨 안에서 모은 XP, 필요한 XP }. 최고 레벨이면 null */
export function affinityProgress(xp: number): { have: number; need: number } | null {
  const lv = affinityLevel(xp);
  if (lv >= AFFINITY_LEVELS.length) return null;
  const base = lv === 0 ? 0 : AFFINITY_LEVELS[lv - 1];
  return { have: xp - base, need: AFFINITY_LEVELS[lv] - base };
}

// ── 프로필 1명의 진행 ─────────────────────────

export interface PuzzleState {
  id: string;
  pieces: number; // 0~4
  complete: boolean;
}

export interface ProfileProgress {
  rewarded: BookRecord[];
  stats: ReadingStats;
  earnedCandies: number;
  spentCandies: number;
  giftedIn: number;
  giftedOut: number;
  /** 별사탕 잔액 */
  starCandies: number;
  characterAffinity: Record<string, number>;
  puzzlePieces: number;
  ink: number;
  joinedTribes: TribeId[];
  /** 지금 영입할 수 있는 남은 자리 수 */
  recruitAvailable: number;
  /** 영입 후보 종족 */
  recruitableTribes: TribeId[];
  itemIds: string[];
  characterIds: string[];
  stageIds: string[];
  puzzles: PuzzleState[];
  mapOpen: boolean;
  /** 지역별 복원 단계 (0~4) */
  regionLevels: Record<string, number>;
  /** 이동할 수 있는 마을 */
  regionIds: string[];
  /** 마을별 퀘스트·보스 진행 */
  towns: Record<string, TownProgress>;
  ctx: ConditionContext;
}

export interface QuestState {
  quest: QuestDefinition;
  current: number;
  target: number;
  complete: boolean;
}

export interface TownBossState {
  boss: TownBossDefinition;
  /** 퀘스트를 모두 끝내 나타났는지 */
  appeared: boolean;
  damage: number;
  defeated: boolean;
}

export interface TownProgress {
  /** 이 마을에서 보상받은 책 수 */
  books: number;
  quests: QuestState[];
  boss: TownBossState | null;
}

export interface WorldContext {
  gifts: GiftRecord[];
  bossDefeats: number;
}

/** 파트너 기록이 없거나(예전 기록) 카탈로그에서 사라진 캐릭터면 기본 캐릭터 */
const partnerOf = (b: BookRecord) => (isKnownCharacter(b.partnerId) ? b.partnerId : DEFAULT_CHARACTER_ID);

export function deriveProfile(profile: UserState, world: WorldContext): ProfileProgress {
  const rewarded = rewardedBooks(profile);
  const stats = computeStats(rewarded);

  let earnedCandies = 0;
  let puzzlePieces = 0;
  let ink = 0;
  const xp: Record<string, number> = {};
  // 마을별 진행 (마을 기능 이전 기록 = regionId 없음 → 세지 않음)
  const regionBooks: Record<string, number> = {};
  const regionGenre: Record<string, Record<string, number>> = {};
  const bossDamage: Record<string, number> = {};
  const questDone = (q: QuestDefinition) => {
    const n = q.goal.genre ? (regionGenre[q.regionId]?.[q.goal.genre] ?? 0) : (regionBooks[q.regionId] ?? 0);
    return n >= q.goal.count;
  };
  const allQuestsDone = (rid: string) => questsOf(rid).every(questDone);

  for (const b of rewarded) {
    // 메인 캐릭터: 종족 보너스
    const mainId = partnerOf(b);
    const tribe = getTribeSafe(getCharacterSafe(mainId).tribe);
    const genreBonus = !!tribe.bonusGenres?.includes(b.genre);
    // 파트너 캐릭터: 패시브 (메인과 같거나 모르는 캐릭터면 없음)
    const buddyId = isKnownCharacter(b.buddyId) && b.buddyId !== mainId ? b.buddyId : null;
    const passive = buddyId ? getCharacterSafe(buddyId).passive : null;
    const pv = passive && passiveApplies(passive, b.genre) ? passive : null;

    earnedCandies += CANDY_PER_BOOK + (b.praised ? PRAISE_BONUS : 0) + (b.isDeepThoughtCompleted ? DEEP_THOUGHT_BONUS : 0) + (tribe.id === "cat" ? CAT_CANDY_BONUS : 0) + (pv?.candy ?? 0);
    xp[mainId] = (xp[mainId] ?? 0) + XP_PER_BOOK + (tribe.id === "cat" ? CAT_XP_BONUS : 0) + (pv?.mainXp ?? 0);
    if (buddyId) xp[buddyId] = (xp[buddyId] ?? 0) + XP_PER_BOOK;
    puzzlePieces += 1 + (tribe.id === "winged" && genreBonus ? 1 : 0) + (tribe.id === "spirit" ? 1 : 0) + (pv?.pieces ?? 0);
    ink += 1 + (tribe.id === "beast" && genreBonus ? 1 : 0) + (tribe.id === "spirit" ? 1 : 0) + (pv?.ink ?? 0);

    // 마을: 퀘스트를 모두 끝낸 뒤에 읽은 책은 마을 보스에게 데미지
    const rid = isKnownRegion(b.regionId) ? b.regionId : null;
    if (rid) {
      const boss = townBossOf(rid);
      if (boss && allQuestsDone(rid)) {
        bossDamage[rid] = (bossDamage[rid] ?? 0) + 1 + (boss.weakGenres.includes(b.genre) ? 1 : 0) + (pv?.damage ?? 0);
      }
      regionBooks[rid] = (regionBooks[rid] ?? 0) + 1;
      const g = (regionGenre[rid] ??= {});
      g[b.genre] = (g[b.genre] ?? 0) + 1;
    }
  }

  const questsDone = QUESTS.filter(questDone).map((q) => q.id);
  earnedCandies += QUESTS.filter((q) => questsDone.includes(q.id)).reduce((n, q) => n + q.rewardCandies, 0);
  const townBossesDefeated = TOWN_BOSSES.filter((tb) => (bossDamage[tb.regionId] ?? 0) >= tb.hp).map((tb) => tb.regionId);
  const towns: Record<string, TownProgress> = {};
  for (const r of REGIONS) {
    const boss = townBossOf(r.id);
    towns[r.id] = {
      books: regionBooks[r.id] ?? 0,
      quests: questsOf(r.id).map((q) => {
        const n = q.goal.genre ? (regionGenre[r.id]?.[q.goal.genre] ?? 0) : (regionBooks[r.id] ?? 0);
        return { quest: q, current: Math.min(n, q.goal.count), target: q.goal.count, complete: n >= q.goal.count };
      }),
      boss: boss
        ? { boss, appeared: allQuestsDone(r.id), damage: Math.min(boss.hp, bossDamage[r.id] ?? 0), defeated: townBossesDefeated.includes(r.id) }
        : null,
    };
  }

  let spentCandies = 0;
  for (const s of profile.snacks) {
    spentCandies += s.cost;
    xp[s.characterId] = (xp[s.characterId] ?? 0) + s.xp;
  }
  const me = profile.childProfileId;
  const giftedIn = world.gifts.filter((g) => g.toProfileId === me).reduce((n, g) => n + g.amount, 0);
  const giftedOut = world.gifts.filter((g) => g.fromProfileId === me).reduce((n, g) => n + g.amount, 0);

  const ctx: ConditionContext = { stats, puzzlePieces, bossDefeats: world.bossDefeats, regionBooks, questsDone, townBossesDefeated };

  // 종족: 내가 고른 종족 + 영입한 종족 + 조건을 채운 히든 종족 (온보딩 전이면 아직 없음)
  const joined = new Set<TribeId>();
  if (profile.selectedTribe) {
    joined.add(profile.selectedTribe);
    profile.recruitedTribes.forEach((t) => joined.add(t));
    TRIBES.forEach((t) => t.hidden && meetsCondition(t.hidden.condition, ctx) && joined.add(t.id));
  }
  const granted = new Set(profile.grantedCharacterIds);
  const characterIds = CHARACTERS.filter(
    (c) => granted.has(c.id) || (c.condition.type === "TRIBE" ? joined.has(c.tribe) : profile.selectedTribe !== null && meetsCondition(c.condition, ctx)),
  ).map((c) => c.id);

  const slots = RECRUIT_MILESTONES.filter((m) => stats.total >= m).length;
  const recruitableTribes = TRIBES.filter((t) => !t.hidden && !joined.has(t.id) && !characterIds.includes(t.leaderId)).map((t) => t.id);
  const recruitAvailable = profile.selectedTribe && recruitableTribes.length ? Math.max(0, slots - profile.recruitedTribes.length) : 0;

  const puzzles = PUZZLES.map((p, i) => {
    const pieces = clamp(puzzlePieces - i * PIECES_PER_PUZZLE, 0, PIECES_PER_PUZZLE);
    return { id: p.id, pieces, complete: pieces >= PIECES_PER_PUZZLE };
  });
  const regionLevels: Record<string, number> = {};
  const stageIds = STAGES.filter((s) => meetsCondition(s.condition, ctx)).map((s) => s.id);
  for (const r of REGIONS) {
    regionLevels[r.id] =
      r.resource === "library"
        ? Math.max(0, stageIds.length - 1)
        : r.resource === "ink"
          ? (r.thresholds ?? []).filter((t) => ink >= t).length
          : r.resource === "quest"
            ? Math.min(4, towns[r.id].quests.filter((q) => q.complete).length + (towns[r.id].boss?.defeated ? 1 : 0))
            : 0;
  }

  return {
    rewarded,
    stats,
    earnedCandies,
    spentCandies,
    giftedIn,
    giftedOut,
    starCandies: earnedCandies - spentCandies + giftedIn - giftedOut,
    characterAffinity: xp,
    puzzlePieces,
    ink,
    joinedTribes: [...joined],
    recruitAvailable,
    recruitableTribes,
    itemIds: ITEMS.filter((i) => meetsCondition(i.condition, ctx)).map((i) => i.id),
    characterIds,
    stageIds,
    puzzles,
    mapOpen: meetsCondition(WORLD_MAP_CONDITION, ctx),
    regionLevels,
    regionIds: REGIONS.filter((r) => r.resource !== "none" && meetsCondition(r.condition, ctx)).map((r) => r.id),
    towns,
    ctx,
  };
}

// ── 가족 전체: 주간 협동 보스 ──────────────────

export interface WeeklyBoss {
  boss: BossDefinition;
  weekKey: string;
  hp: number;
  damage: number;
  defeated: boolean;
  /** 프로필별 이번 주 데미지 */
  contributions: Record<string, number>;
  /** 아이 1명당 목표 */
  goalPerChild: number;
}

export interface WorldProgress {
  boss: WeeklyBoss;
  /** 지금까지 정화한 보스 수 */
  bossDefeats: number;
  profiles: Record<string, ProfileProgress>;
}

export const activeProfiles = (w: Pick<WorldState, "profiles">) => w.profiles.filter((p) => !p.deletedAt);

export function deriveWorld(world: Pick<WorldState, "profiles" | "gifts">, now: Date = new Date()): WorldProgress {
  const profiles = activeProfiles(world);
  const children = profiles.filter((p) => p.profileType === "child").length;
  const current = bossForWeek(weekIndex(now));
  const hp = current.booksPerChild * Math.max(1, children);

  // 주별 가족 합산 데미지
  const weeks = new Map<string, number>();
  const contributions: Record<string, number> = {};
  const thisWeek = weekKey(now);
  for (const p of profiles) {
    for (const b of rewardedBooks(p)) {
      const wk = weekKey(reviewTime(b));
      weeks.set(wk, (weeks.get(wk) ?? 0) + 1);
      if (wk === thisWeek) contributions[p.childProfileId] = (contributions[p.childProfileId] ?? 0) + 1;
    }
  }
  const bossDefeats = [...weeks.values()].filter((dmg) => dmg >= hp).length;
  const damage = weeks.get(thisWeek) ?? 0;

  const ctx: WorldContext = { gifts: world.gifts, bossDefeats };
  const out: Record<string, ProfileProgress> = {};
  for (const p of world.profiles) out[p.childProfileId] = deriveProfile(p, ctx);

  return {
    boss: { boss: current, weekKey: thisWeek, hp, damage, defeated: damage >= hp, contributions, goalPerChild: current.booksPerChild },
    bossDefeats,
    profiles: out,
  };
}

// ── 화면용 도우미 ───────────────────────────

/** 열린 도서관 단계 중 가장 높은 단계 */
export function currentStage(unlockedStageIds: string[]): StageDefinition {
  const open = new Set(unlockedStageIds);
  let cur = STAGES[0];
  for (const s of STAGES) if (open.has(s.id)) cur = s;
  return cur;
}

/** 다음 도서관 단계와 남은 권수 */
export function nextStage(stats: ReadingStats): { stage: StageDefinition; remaining: number } | null {
  for (const s of STAGES) {
    if (s.condition.type !== "TOTAL") continue;
    if (stats.total < s.condition.count) return { stage: s, remaining: s.condition.count - stats.total };
  }
  return null;
}

/** 권수로 열 수 있는 가장 가까운 잠긴 아이템 (말풍선 힌트용) */
export function nextGoal(ownedIds: string[], ctx: ConditionContext): { item: ItemDef; remaining: number } | null {
  const owned = new Set(ownedIds);
  let best: { item: ItemDef; remaining: number } | null = null;
  for (const item of ITEMS) {
    if (owned.has(item.id) || (item.condition.type !== "TOTAL" && item.condition.type !== "GENRE")) continue;
    const { current, target } = getProgress(item.condition, ctx);
    const remaining = target - current;
    if (remaining > 0 && (!best || remaining < best.remaining)) best = { item, remaining };
  }
  return best;
}

/** 지금 보여줄 메인 캐릭터: 열린 캐릭터면 그대로, 아니면 첫 번째 열린 캐릭터 / 기본 캐릭터 */
export function resolvePartner(profile: UserState): CharacterDefinition {
  if (profile.unlockedCharacterIds.includes(profile.selectedCharacterId)) return getCharacterSafe(profile.selectedCharacterId);
  return getCharacterSafe(profile.unlockedCharacterIds[0] ?? DEFAULT_CHARACTER_ID);
}
export const resolveMain = resolvePartner;

/** 메인 옆의 파트너 캐릭터 (없거나, 잠겼거나, 메인과 같으면 null) */
export function resolveBuddy(profile: UserState): CharacterDefinition | null {
  const id = profile.buddyCharacterId;
  if (!id || !isKnownCharacter(id) || !profile.unlockedCharacterIds.includes(id)) return null;
  return id === resolvePartner(profile).id ? null : getCharacterSafe(id);
}

/** 지금 머무는 마을 (모르는 마을이면 도서관) */
export function resolveRegion(profile: UserState): RegionDefinition {
  return getRegionSafe(isKnownRegion(profile.currentRegionId) ? profile.currentRegionId : LIBRARY_REGION_ID);
}

/** 마을 장면: 그릴 장면 · 색이 돌아온 그룹 수 · 복원율 */
export function townScene(region: RegionDefinition, progress: ProfileProgress, stage: StageDefinition): { sceneId: string | null; level: number; percent: number } {
  if (region.resource === "library") return { sceneId: region.sceneId ?? null, level: stage.coloredGroups, percent: stage.percent };
  const lv = progress.regionLevels[region.id] ?? 0;
  return { sceneId: region.sceneId ?? null, level: lv, percent: lv * 25 };
}
