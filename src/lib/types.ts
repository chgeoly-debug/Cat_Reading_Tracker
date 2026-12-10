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
  /** 승인될 때 함께했던 파트너 캐릭터 (친밀도·별사탕 계산용). 예전 기록은 없음 → 기본 캐릭터 */
  partnerId?: string;
}

// ── 카탈로그(마스터 데이터) ────────────────────

/** 꾸미기 부위 */
export type Slot = "background" | "hat" | "face" | "outfit" | "prop";
/** 캐릭터 몸에 입히는 부위 (배경 제외) */
export type WearableSlot = Exclude<Slot, "background">;

/** 해금 조건 (아이템·캐릭터·스테이지 공통) */
export type UnlockCondition =
  | { type: "FREE" }
  | { type: "TOTAL"; count: number }
  | { type: "GENRE"; genre: Genre; count: number };

/**
 * 인라인 SVG 와 이미지(투명 PNG/WebP)를 모두 지원하는 그림 데이터.
 * imageUrl 이 있으면 이미지를 쓰고, 불러오지 못하면 svgContent 로 대체합니다.
 */
export interface HybridAsset {
  /** 그림의 좌표계 (예: 캐릭터·착용 아이템 "0 0 200 200", 배경 "0 0 400 240") */
  viewBox: string;
  /** <svg> 태그를 뺀 내부 SVG 마크업 */
  svgContent?: string;
  /** public/ 기준 이미지 경로 (예: "/assets/items/hat-star.webp") */
  imageUrl?: string;
  /** 좌표계 안에서 이미지가 놓일 영역. 없으면 viewBox 전체 */
  imageBox?: { x: number; y: number; width: number; height: number };
}

export interface ItemDef {
  id: string;
  name: string;
  slot: Slot;
  description: string;
  condition: UnlockCondition;
  asset: HybridAsset;
  /** 옷장 카드에서 아이템 부분만 크게 보여줄 영역 (asset 좌표계 기준) */
  previewViewBox: string;
}

/** 캐릭터별 착용 위치 보정값 (기준 캐릭터 '모모' 대비) */
export interface AnchorOffset {
  x: number;
  y: number;
  scale: number;
}

export interface CharacterDefinition {
  id: string;
  name: string;
  species: string;
  description: string;
  /** 특기 분야: 이 분야 책을 함께 읽으면 친밀도·별사탕 보너스 */
  specialtyGenre?: Genre;
  condition: UnlockCondition;
  /** UI 강조 색 */
  accentColor: string;
  /** 레이어 순서: back → (의상) → front → 표정 → (얼굴장식 · 모자 · 소품) */
  layers: { back: HybridAsset; front: HybridAsset; faceIdle: HybridAsset; faceHappy: HybridAsset };
  /** 부위별 착용 위치 보정. 없으면 {x:0, y:0, scale:1} */
  anchorOffsets: Partial<Record<WearableSlot, AnchorOffset>>;
  /** 쓰다듬을 때 하는 말 */
  cheers: string[];
}

export interface StageDefinition {
  id: string;
  name: string;
  description: string;
  /** 해금 조건 (누적 승인 권수) */
  condition: UnlockCondition;
  /** 세계관 배경의 색 복원 정도 (0 = 흑백, 1 = 완전한 컬러) */
  saturation: number;
  brightness: number;
  /** 이 단계에서 더해지는 장식 레이어 (세계관 배경 좌표계) */
  decoration?: HybridAsset;
}

// ── 사용자 상태 ─────────────────────────────

/** 승인된 책 기준 통계 */
export interface ReadingStats {
  total: number;
  byGenre: Record<Genre, number>;
}

/** 부위별 착용 아이템 id (null = 미착용, 배경 null = 세계관 배경) */
export type Equipped = Record<Slot, string | null>;

/** 현재 사용자 데이터 형식 버전. 형식을 바꾸면 올리고 lib/migrations.ts 에 단계를 추가 */
export const CURRENT_SCHEMA_VERSION = 2;

/** localStorage · 클라우드 · 백업 파일에 저장되는 전체 상태 */
export interface UserState {
  schemaVersion: typeof CURRENT_SCHEMA_VERSION;
  books: BookRecord[];
  ownedItemIds: string[];
  equipped: Equipped;
  parentPin: string;
  /** 착용 아이템·PIN·파트너 등 책 이외의 값이 마지막으로 바뀐 시각 (병합 기준) */
  updatedAt: string;
  /** 현재 파트너 캐릭터 */
  selectedCharacterId: string;
  unlockedCharacterIds: string[];
  unlockedStageIds: string[];
  /** 별사탕 (승인된 책으로 계산되는 값) */
  starCandies: number;
  /** 캐릭터별 친밀도 (승인된 책으로 계산되는 값) */
  characterAffinity: Record<string, number>;
}
