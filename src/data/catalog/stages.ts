import type { RegionDefinition, SceneDefinition, StageDefinition, UnlockCondition } from "../../lib/types";
import {
  LIBRARY_LIGHTS,
  LIBRARY_ROOM,
  LIBRARY_SHELVES,
  LIBRARY_WINDOW,
  OBSERVATORY_CLOUDS,
  OBSERVATORY_DOME,
  OBSERVATORY_SKY,
  OBSERVATORY_STARS,
  VILLAGE_HOUSES,
  VILLAGE_LAND,
  VILLAGE_LANTERNS,
  VILLAGE_NATURE,
} from "./art/world";
import { BACKGROUND_FRAME } from "./items";

// ─────────────────────────────────────────────
// 세계관 《잃어버린 색깔을 찾아서》
//  - 장면(SCENES): 색 그룹 레이어 묶음. 열린 그룹만 컬러, 나머지는 흑백 선화(색칠공부 그림)로 그려짐
//  - 도서관 단계(STAGES): 누적 보상 권수로 '별빛 중앙 도서관' 의 색 그룹이 하나씩 열림
//  - 지역(REGIONS): 세계 지도의 마을. 지도에서 마을을 눌러 옮겨 다니고,
//    지금 머무는 마을에서 읽은 책만 그 마을의 아이템·퀘스트·보스(towns.ts)에 셉니다.
//    도서관은 처음부터, 먹물 마을은 4권(지도 열림)부터, 구름 천문대는 먹물 마을 보스를 정화하면 열림
//  - 순서대로 정렬해 두세요. 열린 단계 중 마지막이 '현재 단계'입니다.
// ─────────────────────────────────────────────

const group = (svgContent: string) => ({ viewBox: BACKGROUND_FRAME, svgContent });

export const SCENES: SceneDefinition[] = [
  {
    id: "scene-library",
    name: "별빛 중앙 도서관",
    viewBox: BACKGROUND_FRAME,
    // 색이 돌아오는 순서: 방·바닥 → 책장 → 별 창문·화분 → 등불·빛
    groups: [group(LIBRARY_ROOM), group(LIBRARY_SHELVES), group(LIBRARY_WINDOW), group(LIBRARY_LIGHTS)],
  },
  {
    id: "scene-ink-village",
    name: "먹물 마을",
    viewBox: BACKGROUND_FRAME,
    groups: [group(VILLAGE_LAND), group(VILLAGE_HOUSES), group(VILLAGE_NATURE), group(VILLAGE_LANTERNS)],
  },
  {
    id: "scene-cloud-observatory",
    name: "구름 천문대",
    viewBox: BACKGROUND_FRAME,
    // 퀘스트를 끝낼 때마다 한 그룹씩, 보스를 정화하면 마지막 그룹
    groups: [group(OBSERVATORY_SKY), group(OBSERVATORY_CLOUDS), group(OBSERVATORY_DOME), group(OBSERVATORY_STARS)],
  },
];

export const LIBRARY_SCENE_ID = "scene-library";

export const STAGES: StageDefinition[] = [
  {
    id: "lib-0",
    name: "색을 잃은 도서관",
    description: "먼지 뭉치들이 색을 모두 먹어 버렸어요. 책을 읽으면 색이 돌아와요.",
    condition: { type: "FREE" },
    percent: 0,
    coloredGroups: 0,
  },
  {
    id: "lib-25",
    name: "깨어나는 바닥",
    description: "첫 책이 바닥과 러그에 따뜻한 색을 칠했어요.",
    condition: { type: "TOTAL", count: 1 },
    percent: 25,
    coloredGroups: 1,
  },
  {
    id: "lib-50",
    name: "알록달록 책장",
    description: "책장마다 책들이 제 색을 되찾았어요.",
    condition: { type: "TOTAL", count: 2 },
    percent: 50,
    coloredGroups: 2,
  },
  {
    id: "lib-75",
    name: "별이 보이는 창",
    description: "아치 창 너머로 별빛 밤하늘이 보여요.",
    condition: { type: "TOTAL", count: 3 },
    percent: 75,
    coloredGroups: 3,
  },
  {
    id: "lib-100",
    name: "별빛 중앙 도서관",
    description: "등불이 켜지고 도서관이 완전히 되살아났어요! 세계 지도가 열렸어요.",
    condition: { type: "TOTAL", count: 4 },
    percent: 100,
    coloredGroups: 4,
  },
];

/** 세계 지도가 열리는 조건 */
export const WORLD_MAP_CONDITION: UnlockCondition = { type: "TOTAL", count: 4 };

export const LIBRARY_REGION_ID = "region-library";

export const REGIONS: RegionDefinition[] = [
  {
    id: "region-library",
    name: "별빛 중앙 도서관",
    emoji: "📚",
    description: "모든 이야기가 모이는 곳. 여행이 시작되는 마을",
    resource: "library",
    sceneId: "scene-library",
    condition: { type: "FREE" },
    mapPos: { x: 24, y: 66 },
    links: ["region-ink-village"],
  },
  {
    id: "region-ink-village",
    name: "먹물 마을",
    emoji: "🏘️",
    description: "역사·예술 책의 먹물로 색을 되찾는 수인족 마을",
    resource: "ink",
    thresholds: [2, 4, 6, 8],
    sceneId: "scene-ink-village",
    condition: WORLD_MAP_CONDITION,
    mapPos: { x: 68, y: 72 },
    links: ["region-cloud-observatory", "region-sea-archive"],
  },
  {
    id: "region-cloud-observatory",
    name: "구름 천문대",
    emoji: "🔭",
    description: "익인족이 구름 위에서 별을 세는 곳",
    resource: "quest",
    sceneId: "scene-cloud-observatory",
    condition: { type: "TOWN_BOSS", regionId: "region-ink-village" },
    mapPos: { x: 56, y: 24 },
  },
  {
    id: "region-sea-archive",
    name: "바다 서고",
    emoji: "🐚",
    description: "파도 소리가 들리는 서고 · 곧 열려요",
    resource: "none",
    condition: { type: "NEVER" },
    mapPos: { x: 86, y: 38 },
  },
];
