// ─────────────────────────────────────────────
// 냥이 책방 · 도메인 타입 정의
// ─────────────────────────────────────────────

/** 책 분야 */
export type Genre = "SCIENCE" | "LITERATURE" | "HISTORY" | "ART" | "ETC";

/** 독서 기록 상태: 승인 대기 → 승인 완료 / 다시 읽기(반려) */
export type BookStatus = "PENDING" | "APPROVED" | "REJECTED";

/** 별점 */
export type Rating = 1 | 2 | 3 | 4 | 5;

export interface BookRecord {
  id: string;
  title: string;
  genre: Genre;
  rating: Rating;
  status: BookStatus;
  createdAt: string; // ISO
  reviewedAt?: string; // 부모가 승인/반려한 시각
  updatedAt: string; // 마지막 변경 시각 (기기 간 병합 기준)
  deletedAt?: string; // 삭제 표시 (병합 시 되살아나지 않도록 실제로 지우지 않음)
}

/** 고양이 꾸미기 부위 (그려지는 레이어 순서와는 별개) */
export type Slot = "background" | "hat" | "face" | "outfit" | "prop";

/** 아이템 해금 조건 */
export type UnlockCondition =
  | { type: "FREE" }
  | { type: "TOTAL"; count: number }
  | { type: "GENRE"; genre: Genre; count: number };

/** 아이템 마스터 데이터 (그림은 components/cat/itemArt.tsx 에서 id로 매핑) */
export interface ItemDef {
  id: string;
  name: string;
  slot: Slot;
  description: string;
  condition: UnlockCondition;
}

/** 승인된 책 기준 통계 */
export interface ReadingStats {
  total: number;
  byGenre: Record<Genre, number>;
}

/** 부위별 착용 아이템 id (null = 미착용) */
export type Equipped = Record<Slot, string | null>;

/** localStorage 에 영구 저장되는 전체 상태 */
export interface AppState {
  version: 1;
  books: BookRecord[];
  ownedItemIds: string[];
  equipped: Equipped;
  parentPin: string;
  /** 착용 아이템·PIN 등 책 이외의 값이 마지막으로 바뀐 시각 (병합 기준) */
  updatedAt: string;
}
