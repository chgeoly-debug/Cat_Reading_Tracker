import type { TribeDefinition, TribeId } from "../../lib/types";

// ─────────────────────────────────────────────
// 종족 마스터 데이터 (온보딩 카드 · 보너스 · 영입)
//  - 보너스 수치는 rewards.ts, 계산은 lib/progress.ts 에서 합니다.
//  - 보너스는 책이 승인될 때 '함께한 파트너'의 종족 기준으로 붙습니다.
//    처음 파트너는 내가 고른 종족의 대표 사서입니다.
// ─────────────────────────────────────────────

export const TRIBES: TribeDefinition[] = [
  {
    id: "cat",
    name: "묘인족",
    emoji: "🐱",
    leaderId: "momo",
    perk: "균형형 · 어떤 분야든 승인될 때마다 별사탕 +1, 친밀도 +1",
    color: "#F7A65A",
  },
  {
    id: "winged",
    name: "익인족",
    emoji: "🦉",
    leaderId: "owl-dr-bu",
    perk: "과학·문학 책이 승인되면 비밀 퍼즐 조각 +1",
    bonusGenres: ["SCIENCE", "LITERATURE"],
    color: "#86C5F0",
  },
  {
    id: "beast",
    name: "수인족",
    emoji: "🦝",
    leaderId: "tori",
    perk: "역사·예술 책이 승인되면 마을 복원 먹물 +1",
    bonusGenres: ["HISTORY", "ART"],
    color: "#D9682B",
  },
  {
    id: "spirit",
    name: "정령족",
    emoji: "🔖",
    leaderId: "lumi",
    perk: "히든 · 함께 읽으면 퍼즐 조각 +1, 먹물 +1",
    hidden: { condition: { type: "TOTAL", count: 12 } },
    color: "#B8A2E3",
  },
];

/** 누적 보상 권수가 이 값에 닿을 때마다 새 종족(동물 사서)을 한 명 영입할 수 있음 */
export const RECRUIT_MILESTONES = [3, 6];

export const TRIBE_IDS = TRIBES.map((t) => t.id);
const TRIBE_MAP = new Map(TRIBES.map((t) => [t.id, t]));

export function isTribeId(v: unknown): v is TribeId {
  return typeof v === "string" && TRIBE_MAP.has(v as TribeId);
}

/** 종족 조회. 모르는 값이면 묘인족 */
export function getTribeSafe(id: string | null | undefined): TribeDefinition {
  return (id && TRIBE_MAP.get(id as TribeId)) || TRIBES[0];
}
