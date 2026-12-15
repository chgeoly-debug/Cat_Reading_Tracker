// ─────────────────────────────────────────────
// 카탈로그 진입점
// 사용자 데이터에 저장된 id 는 카탈로그에서 사라지거나 바뀔 수 있으므로,
// 화면과 로직에서는 아래의 *Safe 조회 함수만 사용하세요. (절대 throw 하지 않음)
// ─────────────────────────────────────────────

import type { CharacterDefinition, ItemDef, PuzzleDefinition, RegionDefinition, SceneDefinition, StageDefinition } from "../../lib/types";
import { CHARACTERS, DEFAULT_CHARACTER_ID } from "./characters";
import { ITEMS } from "./items";
import { PUZZLES } from "./puzzles";
import { LIBRARY_REGION_ID, REGIONS, SCENES, STAGES } from "./stages";

export { BACKGROUND_FRAME, CHARACTER_FRAME, ITEMS, SLOTS } from "./items";
export { ANCHOR_PIVOTS, CHARACTERS, DEFAULT_CHARACTER_ID } from "./characters";
export { LIBRARY_REGION_ID, LIBRARY_SCENE_ID, REGIONS, SCENES, STAGES, WORLD_MAP_CONDITION } from "./stages";
export { QUESTS, TOWN_BOSSES, questsOf, townBossOf } from "./towns";
export { PUZZLES } from "./puzzles";
export { BOSSES, bossForWeek } from "./bosses";
export { RECRUIT_MILESTONES, TRIBES, TRIBE_IDS, getTribeSafe, isTribeId } from "./tribes";
export * from "./rewards";
export { TIMELINE, type Milestone } from "./timeline";
export { INK, LINEART, TOKENS } from "./tokens";

const ITEM_MAP = new Map(ITEMS.map((i) => [i.id, i]));
const CHARACTER_MAP = new Map(CHARACTERS.map((c) => [c.id, c]));
const STAGE_MAP = new Map(STAGES.map((s) => [s.id, s]));
const PUZZLE_MAP = new Map(PUZZLES.map((p) => [p.id, p]));
const SCENE_MAP = new Map(SCENES.map((s) => [s.id, s]));
const REGION_MAP = new Map(REGIONS.map((r) => [r.id, r]));

const warned = new Set<string>();
function warnMissing(kind: string, id: unknown) {
  const key = `${kind}:${String(id)}`;
  if (process.env.NODE_ENV !== "production" && !warned.has(key)) {
    warned.add(key);
    console.warn(`[catalog] 알 수 없는 ${kind} id: ${String(id)} (무시하거나 기본값으로 대체합니다)`);
  }
}

/** 아이템 조회. 없으면 undefined (화면에서는 그리지 않음) */
export function getItemSafe(id: string | null | undefined): ItemDef | undefined {
  if (!id) return undefined;
  const item = ITEM_MAP.get(id);
  if (!item) warnMissing("아이템", id);
  return item;
}

export function isKnownItem(id: unknown): id is string {
  return typeof id === "string" && ITEM_MAP.has(id);
}

/** 캐릭터 조회. 없으면 기본 캐릭터로 대체 (항상 그릴 수 있는 값 반환) */
export function getCharacterSafe(id: string | null | undefined): CharacterDefinition {
  const c = id ? CHARACTER_MAP.get(id) : undefined;
  if (id && !c) warnMissing("캐릭터", id);
  return c ?? CHARACTER_MAP.get(DEFAULT_CHARACTER_ID)!;
}

export function isKnownCharacter(id: unknown): id is string {
  return typeof id === "string" && CHARACTER_MAP.has(id);
}

/** 스테이지 조회. 없으면 첫 스테이지로 대체 */
export function getStageSafe(id: string | null | undefined): StageDefinition {
  const s = id ? STAGE_MAP.get(id) : undefined;
  if (id && !s) warnMissing("스테이지", id);
  return s ?? STAGES[0];
}

export function isKnownStage(id: unknown): id is string {
  return typeof id === "string" && STAGE_MAP.has(id);
}

export function getPuzzleSafe(id: string | null | undefined): PuzzleDefinition | undefined {
  const p = id ? PUZZLE_MAP.get(id) : undefined;
  if (id && !p) warnMissing("퍼즐", id);
  return p;
}

/** 장면 조회. 없으면 첫 장면(별빛 중앙 도서관) */
export function getSceneSafe(id: string | null | undefined): SceneDefinition {
  const s = id ? SCENE_MAP.get(id) : undefined;
  if (id && !s) warnMissing("장면", id);
  return s ?? SCENES[0];
}

export function isKnownRegion(id: unknown): id is string {
  return typeof id === "string" && REGION_MAP.has(id);
}

/** 마을 조회. 없으면 별빛 중앙 도서관 */
export function getRegionSafe(id: string | null | undefined): RegionDefinition {
  const r = id ? REGION_MAP.get(id) : undefined;
  if (id && !r) warnMissing("마을", id);
  return r ?? REGION_MAP.get(LIBRARY_REGION_ID)!;
}
