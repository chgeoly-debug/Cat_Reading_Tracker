import type { BossDefinition } from "../../lib/types";
import { DUST_MONSTER, DUST_MONSTER_PURIFIED } from "./art/world";

// ─────────────────────────────────────────────
// 주간 협동 보스
//  - 매주 월요일에 새로 나타납니다. 체력 = booksPerChild × 아이 수
//  - 그 주에 가족 모두가 보상받은 책 1권 = 데미지 1 (부모 플레이어 책 포함)
//  - 정화할 때마다(누적 n번째) 아이템 condition { type: "BOSS", order: n } 이 가족 모두에게 드랍
// ─────────────────────────────────────────────

export const BOSSES: BossDefinition[] = [
  {
    id: "boss-dust-bunny",
    name: "먼지 뭉치 몬스터",
    description: "도서관의 색을 먹어 치우는 먼지 뭉치! 온 가족이 책을 읽어 정화해요.",
    booksPerChild: 2,
    art: { viewBox: "0 0 200 200", svgContent: DUST_MONSTER },
    purifiedArt: { viewBox: "0 0 200 200", svgContent: DUST_MONSTER_PURIFIED },
  },
];

/** 이번 주의 보스 (주차 번호로 돌아가며 등장) */
export function bossForWeek(weekIndex: number): BossDefinition {
  return BOSSES[((weekIndex % BOSSES.length) + BOSSES.length) % BOSSES.length];
}
