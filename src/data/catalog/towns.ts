import type { QuestDefinition, TownBossDefinition } from "../../lib/types";
import { DUST_KING, DUST_KING_PURIFIED, INK_GOBLIN, INK_GOBLIN_PURIFIED, STORM_CLOUD, STORM_CLOUD_PURIFIED } from "./art/world";

// ─────────────────────────────────────────────
// 마을 퀘스트 & 마을 보스 (마을마다 그 마을에서만 진행)
//  - 퀘스트: 그 마을에 머무는 동안 보상받은 책만 셉니다 (goal.genre 가 있으면 그 분야만)
//    완료하면 rewardCandies 별사탕 + items.ts 의 condition { type: "QUEST", questId } 아이템
//  - 보스: 그 마을 퀘스트를 모두 끝낸 '다음' 마을에서 읽은 책 1권 = 데미지 1
//    약점 분야 책 +1, 파트너 패시브(damage) +1. 정화하면 condition { type: "TOWN_BOSS" } 아이템
//  - id 는 사용자 기록과 맞물려 계산되므로 바꾸지 마세요.
// ─────────────────────────────────────────────

export const QUESTS: QuestDefinition[] = [
  // 별빛 중앙 도서관
  { id: "q-lib-first", regionId: "region-library", emoji: "📗", name: "첫 책 정리", description: "도서관에서 책 1권 읽기", goal: { count: 1 }, rewardCandies: 2 },
  { id: "q-lib-science", regionId: "region-library", emoji: "🔬", name: "과학 서가 깨우기", description: "도서관에서 과학 책 1권 읽기", goal: { count: 1, genre: "SCIENCE" }, rewardCandies: 2 },
  { id: "q-lib-story", regionId: "region-library", emoji: "🧚", name: "이야기 서가 깨우기", description: "도서관에서 문학 책 1권 읽기", goal: { count: 1, genre: "LITERATURE" }, rewardCandies: 3 },

  // 먹물 마을
  { id: "q-ink-history", regionId: "region-ink-village", emoji: "🏯", name: "옛이야기 듣기", description: "먹물 마을에서 역사 책 1권 읽기", goal: { count: 1, genre: "HISTORY" }, rewardCandies: 2 },
  { id: "q-ink-art", regionId: "region-ink-village", emoji: "🎨", name: "담벼락 색칠", description: "먹물 마을에서 예술 책 1권 읽기", goal: { count: 1, genre: "ART" }, rewardCandies: 2 },
  { id: "q-ink-lanterns", regionId: "region-ink-village", emoji: "🏮", name: "등불 밝히기", description: "먹물 마을에서 책 3권 읽기", goal: { count: 3 }, rewardCandies: 3 },

  // 구름 천문대
  { id: "q-obs-science", regionId: "region-cloud-observatory", emoji: "🔭", name: "별 관찰 일지", description: "천문대에서 과학 책 2권 읽기", goal: { count: 2, genre: "SCIENCE" }, rewardCandies: 3 },
  { id: "q-obs-story", regionId: "region-cloud-observatory", emoji: "🌙", name: "별자리 전설", description: "천문대에서 문학 책 1권 읽기", goal: { count: 1, genre: "LITERATURE" }, rewardCandies: 2 },
  { id: "q-obs-night", regionId: "region-cloud-observatory", emoji: "✨", name: "밤새 책 읽기", description: "천문대에서 책 3권 읽기", goal: { count: 3 }, rewardCandies: 3 },
];

export const TOWN_BOSSES: TownBossDefinition[] = [
  {
    id: "tboss-dust-king",
    regionId: "region-library",
    name: "먼지 대왕",
    description: "도서관 맨 꼭대기 책장에 숨어 있던 먼지 뭉치들의 대왕!",
    hp: 3,
    weakGenres: ["SCIENCE", "LITERATURE"],
    art: { viewBox: "0 0 200 200", svgContent: DUST_KING },
    purifiedArt: { viewBox: "0 0 200 200", svgContent: DUST_KING_PURIFIED },
  },
  {
    id: "tboss-ink-goblin",
    regionId: "region-ink-village",
    name: "먹물 얼룩 도깨비",
    description: "마을 담벼락의 색을 먹물로 덮어 버린 장난꾸러기 도깨비",
    hp: 4,
    weakGenres: ["HISTORY", "ART"],
    art: { viewBox: "0 0 200 200", svgContent: INK_GOBLIN },
    purifiedArt: { viewBox: "0 0 200 200", svgContent: INK_GOBLIN_PURIFIED },
  },
  {
    id: "tboss-storm-cloud",
    regionId: "region-cloud-observatory",
    name: "먹구름 몬스터",
    description: "천문대 하늘을 가려 별이 안 보이게 하는 먹구름",
    hp: 5,
    weakGenres: ["SCIENCE"],
    art: { viewBox: "0 0 200 200", svgContent: STORM_CLOUD },
    purifiedArt: { viewBox: "0 0 200 200", svgContent: STORM_CLOUD_PURIFIED },
  },
];

export const questsOf = (regionId: string) => QUESTS.filter((q) => q.regionId === regionId);
export const townBossOf = (regionId: string) => TOWN_BOSSES.find((b) => b.regionId === regionId);
