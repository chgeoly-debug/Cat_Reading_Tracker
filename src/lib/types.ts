// ─────────────────────────────────────────────
// 냥이 책방: 잃어버린 색깔을 찾아서 · 도메인 타입 정의
//
//  WorldState (가족 1개 = 클라우드 1행 = 백업 파일 1개)
//   ├─ profiles: UserState[]   첫째 · 둘째 · 아빠 … (아이/부모 플레이어)
//   │    └─ books, equipped, snacks …
//   └─ gifts: GiftRecord[]     부모 → 아이 별사탕 선물 장부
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
  reviewedAt?: string; // 승인/반려한 시각 (부모 플레이어 책은 자동 승인 시각)
  updatedAt: string; // 마지막 변경 시각 (기기 간 병합 기준)
  deletedAt?: string; // 삭제 표시 (병합 시 되살아나지 않도록 실제로 지우지 않음)
  /** 승인될 때 함께했던 파트너 캐릭터 (종족 보너스·친밀도 계산용). 예전 기록은 없음 → 기본 캐릭터 */
  partnerId?: string;
  /** 🌟 칭찬 보너스 승인 (+별사탕 1) */
  praised?: boolean;
  /** 부모 플레이어 책: 기록하자마자 자동 승인됨 */
  autoApproved?: boolean;
}

// ── 종족 ──────────────────────────────────

/** 묘인족 · 익인족 · 수인족 · 정령족(히든) */
export type TribeId = "cat" | "winged" | "beast" | "spirit";

export interface TribeDefinition {
  id: TribeId;
  name: string;
  emoji: string;
  /** 종족 대표 사서 캐릭터 id */
  leaderId: string;
  /** 보너스 설명 (온보딩 카드) */
  perk: string;
  /** 보너스가 붙는 분야 (없으면 모든 분야) */
  bonusGenres?: Genre[];
  /** 히든 종족: 온보딩에서 고를 수 없고 조건을 채우면 스스로 합류 */
  hidden?: { condition: UnlockCondition };
  color: string;
}

// ── 카탈로그(마스터 데이터) ────────────────────

/** 꾸미기 부위 */
export type Slot = "background" | "hat" | "face" | "outfit" | "prop";
/** 캐릭터 몸에 입히는 부위 (배경 제외) */
export type WearableSlot = Exclude<Slot, "background">;

/**
 * 해금 조건 (아이템·캐릭터·스테이지 공통). 권수는 모두 '보상받은 승인 책' 기준.
 *  TRIBE  : 그 캐릭터의 종족이 내 종족이거나 영입한 종족일 때
 *  PUZZLE : 비밀 퍼즐을 완성했을 때
 *  BOSS   : 가족이 주간 보스를 n번째로 정화했을 때 (가족 모두에게 드랍)
 *  NEVER  : 직접 열 수 없음 (예전 데이터로만 보유)
 */
export type UnlockCondition =
  | { type: "FREE" }
  | { type: "TOTAL"; count: number }
  | { type: "GENRE"; genre: Genre; count: number }
  | { type: "TRIBE" }
  | { type: "PUZZLE"; puzzleId: string }
  | { type: "BOSS"; order: number }
  | { type: "NEVER" };

/**
 * 인라인 SVG 와 이미지(투명 PNG/WebP)를 모두 지원하는 그림 데이터.
 * imageUrl 이 있으면 이미지를 쓰고, 불러오지 못하면 svgContent 로 대체합니다.
 * 어느 쪽이든 화면에서는 벡터 그대로 그려지고, 캐릭터·착용 아이템에는 흰색 스티커 테두리가 붙습니다.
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

export type Rarity = "common" | "rare" | "legendary" | "special";

export interface ItemDef {
  id: string;
  name: string;
  slot: Slot;
  description: string;
  condition: UnlockCondition;
  rarity: Rarity;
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
  tribe: TribeId;
  /** 특기 분야 (설명용) */
  specialtyGenre?: Genre;
  condition: UnlockCondition;
  /** UI 강조 색 */
  accentColor: string;
  /** 레이어 순서: back → (의상) → front → 표정 → (얼굴장식 · 모자 · 소품) */
  layers: { back: HybridAsset; front: HybridAsset; faceIdle: HybridAsset; faceBlink: HybridAsset; faceHappy: HybridAsset };
  /** 부위별 착용 위치 보정. 없으면 {x:0, y:0, scale:1} */
  anchorOffsets: Partial<Record<WearableSlot, AnchorOffset>>;
  /** 쓰다듬을 때 하는 말 */
  cheers: string[];
}

/** 색을 되찾아 가는 장면 (별빛 중앙 도서관 · 먹물 마을 …) */
export interface SceneDefinition {
  id: string;
  name: string;
  viewBox: string;
  /** 색 그룹 레이어. 앞에서부터 하나씩 색이 돌아옴 (나머지는 흑백 선화) */
  groups: HybridAsset[];
}

export interface StageDefinition {
  id: string;
  name: string;
  description: string;
  /** 해금 조건 (누적 보상 권수) */
  condition: UnlockCondition;
  /** 도서관 복원율 (0~100) */
  percent: number;
  /** 색이 돌아온 그룹 수 (SceneDefinition.groups 기준) */
  coloredGroups: number;
}

/** 세계 지도의 지역 */
export interface RegionDefinition {
  id: string;
  name: string;
  emoji: string;
  description: string;
  /** 복원 진행 재료: library = 도서관 단계, ink = 먹물, none = 아직 잠김(곧 열림) */
  resource: "library" | "ink" | "none";
  /** ink 지역: 단계별 필요 먹물 (오름차순) */
  thresholds?: number[];
  sceneId?: string;
}

/** 2x2 비밀 책장 퍼즐: 조각 4개를 모으면 전설 아이템 */
export interface PuzzleDefinition {
  id: string;
  name: string;
  /** 완성 보상 아이템 */
  rewardItemId: string;
  /** 퍼즐 그림 (조각을 모을수록 색이 돌아옴) */
  picture: HybridAsset;
}

/** 주간 협동 보스 */
export interface BossDefinition {
  id: string;
  name: string;
  description: string;
  /** 아이 1명당 한 주 목표 권수 (보스 체력 = 목표 × 아이 수) */
  booksPerChild: number;
  art: HybridAsset;
  /** 정화된 모습 */
  purifiedArt: HybridAsset;
}

// ── 사용자 상태 ─────────────────────────────

/** 보상받은 승인 책 기준 통계 */
export interface ReadingStats {
  total: number;
  byGenre: Record<Genre, number>;
}

/** 부위별 착용 아이템 id (null = 미착용, 배경 null = 세계관 배경) */
export type Equipped = Record<Slot, string | null>;

export type ProfileType = "child" | "parent";

/** 별사탕으로 간식 주기 (친밀도 XP). cost 0 은 마이그레이션 보정 기록 */
export interface SnackRecord {
  id: string;
  at: string;
  characterId: string;
  cost: number;
  xp: number;
}

/** 별사탕 선물 (부모 → 아이). fromProfileId "system" 은 마이그레이션 보정 */
export interface GiftRecord {
  id: string;
  at: string;
  fromProfileId: string;
  toProfileId: string;
  amount: number;
}

/** 현재 데이터 형식 버전. 형식을 바꾸면 올리고 utils/migration.ts 에 단계를 추가 */
export const CURRENT_SCHEMA_VERSION = 3;

/** 플레이어 1명(아이 또는 부모)의 상태 */
export interface UserState {
  schemaVersion: typeof CURRENT_SCHEMA_VERSION;
  /** 이 프로필이 속한 가족 세계 */
  worldId: string;
  /** 프로필 id (가족 안에서 고유) */
  childProfileId: string;
  profileType: ProfileType;
  name: string;
  /** 처음 고른 종족. null = 아직 온보딩 전 */
  selectedTribe: TribeId | null;
  /** 3권·6권마다 영입한 종족 */
  recruitedTribes: TribeId[];
  /** 조건과 상관없이 갖고 있는 캐릭터 (예전 버전에서 연 캐릭터 보존용) */
  grantedCharacterIds: string[];
  /** 현재 파트너 캐릭터 */
  selectedCharacterId: string;
  books: BookRecord[];
  equipped: Equipped;
  snacks: SnackRecord[];
  createdAt: string;
  /** 이름·종족·착용·파트너 등 책 이외의 값이 마지막으로 바뀐 시각 (병합 기준) */
  updatedAt: string;
  deletedAt?: string;

  // ── 계산값 (저장은 되지만 항상 책·장부로 다시 계산) ──
  ownedItemIds: string[];
  unlockedCharacterIds: string[];
  unlockedStageIds: string[];
  /** 별사탕 잔액 = 번 것 − 간식 + 받은 선물 − 보낸 선물 */
  starCandies: number;
  /** 캐릭터별 친밀도 XP */
  characterAffinity: Record<string, number>;
  puzzlePieces: number;
  ink: number;
}

/** localStorage · 클라우드 · 백업 파일에 저장되는 가족 전체 상태 */
export interface WorldState {
  schemaVersion: typeof CURRENT_SCHEMA_VERSION;
  worldId: string;
  profiles: UserState[];
  gifts: GiftRecord[];
  parentPin: string;
  createdAt: string;
  /** PIN 등 가족 공통 설정이 마지막으로 바뀐 시각 */
  updatedAt: string;
}
