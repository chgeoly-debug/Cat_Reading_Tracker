import type { ItemDef, Rarity, Slot } from "../../lib/types";
import { BACKGROUND_SVG } from "./art/backgrounds";
import { FACE_SVG } from "./art/faces";
import { HAT_SVG } from "./art/hats";
import { LEGENDARY_SVG } from "./art/legendary";
import { OUTFIT_SVG } from "./art/outfits";
import { PROP_SVG } from "./art/props";
import { TOWN_SVG } from "./art/town";

// ─────────────────────────────────────────────
// 아이템 마스터 데이터
//  - id 는 사용자 데이터에 저장되므로 한 번 정하면 바꾸거나 재사용하지 마세요.
//  - 착용 아이템 좌표계: CHARACTER_FRAME (기준 캐릭터 '모모' 위에 맞춰 그림)
//  - 배경 좌표계: BACKGROUND_FRAME
// 추가 방법은 프로젝트 루트의 CONTENT_EXPANSION_GUIDE.md 참고
// ─────────────────────────────────────────────

export const CHARACTER_FRAME = "0 0 200 200";
export const BACKGROUND_FRAME = "0 0 400 240";

type Def = Omit<ItemDef, "asset" | "previewViewBox" | "rarity"> & { preview?: string; rarity?: Rarity };

const DEFS: Def[] = [
  // ── 기본 & 누적 권수 ──────────────────────
  { id: "bg-room", name: "아늑한 내 방", slot: "background", condition: { type: "FREE" }, description: "냥이가 제일 좋아하는 책 읽는 방" },
  { id: "face-round-glasses", name: "동글 독서 안경", slot: "face", condition: { type: "TOTAL", count: 1 }, description: "첫 책을 다 읽은 기념 안경", preview: "40 66 120 44" },
  { id: "bg-forest", name: "숲속 피크닉", slot: "background", condition: { type: "TOTAL", count: 3 }, description: "햇살 좋은 숲에서 책 읽기" },
  { id: "outfit-scarf", name: "포근한 목도리", slot: "outfit", condition: { type: "TOTAL", count: 5 }, description: "책 다섯 권만큼 따뜻해요", preview: "46 114 108 80" },
  { id: "hat-grad", name: "박사 학사모", slot: "hat", condition: { type: "TOTAL", count: 7 }, description: "이제 냥이는 책 박사!", preview: "40 10 120 70" },
  { id: "bg-library", name: "꿈의 도서관", slot: "background", condition: { type: "TOTAL", count: 10 }, description: "끝없이 펼쳐진 책장" },

  // ── 과학/자연 ────────────────────────────
  { id: "face-goggles", name: "실험 고글", slot: "face", condition: { type: "GENRE", genre: "SCIENCE", count: 1 }, description: "보글보글 실험할 때 필수!", preview: "40 66 120 44" },
  { id: "prop-magnifier", name: "탐험 돋보기", slot: "prop", condition: { type: "GENRE", genre: "SCIENCE", count: 2 }, description: "작은 곤충도 크게 보여요", preview: "130 110 70 86" },
  { id: "bg-space", name: "반짝 우주", slot: "background", condition: { type: "GENRE", genre: "SCIENCE", count: 3 }, description: "별과 행성 사이를 둥둥" },
  { id: "hat-astronaut", name: "우주 헬멧", slot: "hat", condition: { type: "GENRE", genre: "SCIENCE", count: 5 }, description: "우주 비행사 냥이 출동!", preview: "30 16 140 140" },

  // ── 문학/동화 ────────────────────────────
  { id: "hat-flower", name: "꽃 화관", slot: "hat", condition: { type: "GENRE", genre: "LITERATURE", count: 1 }, description: "동화 속 주인공처럼", preview: "45 20 110 60" },
  { id: "prop-wand", name: "요정 지팡이", slot: "prop", condition: { type: "GENRE", genre: "LITERATURE", count: 2 }, description: "이야기에 마법을 걸어요", preview: "126 80 80 112" },
  { id: "outfit-wizard", name: "마법사 망토", slot: "outfit", condition: { type: "GENRE", genre: "LITERATURE", count: 3 }, description: "별이 반짝이는 보라 망토", preview: "36 114 128 84" },

  // ── 역사/사회 ────────────────────────────
  { id: "prop-scroll", name: "옛날 두루마리", slot: "prop", condition: { type: "GENRE", genre: "HISTORY", count: 1 }, description: "옛이야기가 적혀 있어요", preview: "120 110 80 96" },
  { id: "outfit-hanbok", name: "색동 한복", slot: "outfit", condition: { type: "GENRE", genre: "HISTORY", count: 2 }, description: "알록달록 색동 소매", preview: "36 112 128 76" },
  { id: "hat-crown", name: "임금님 왕관", slot: "hat", condition: { type: "GENRE", genre: "HISTORY", count: 3 }, description: "역사 속 임금님이 된 기분", preview: "55 0 90 62" },
  { id: "bg-castle", name: "옛 성 언덕", slot: "background", condition: { type: "GENRE", genre: "HISTORY", count: 5 }, description: "노을 지는 성곽 마을" },

  // ── 예술/만화 ────────────────────────────
  { id: "hat-beret", name: "화가 베레모", slot: "hat", condition: { type: "GENRE", genre: "ART", count: 1 }, description: "멋쟁이 화가의 상징", preview: "40 14 112 56" },
  { id: "prop-palette", name: "무지개 팔레트", slot: "prop", condition: { type: "GENRE", genre: "ART", count: 2 }, description: "어떤 색이든 칠할 수 있어요", preview: "126 100 76 96" },
  { id: "face-heart-glasses", name: "하트 선글라스", slot: "face", condition: { type: "GENRE", genre: "ART", count: 3 }, description: "세상이 핑크빛으로!", preview: "40 66 120 44" },

  // ── 기타 ────────────────────────────────
  { id: "outfit-bowtie", name: "멋쟁이 나비넥타이", slot: "outfit", condition: { type: "GENRE", genre: "ETC", count: 1 }, description: "어디든 갈 준비 완료", preview: "70 118 60 44" },
  { id: "prop-balloon", name: "둥실 풍선", slot: "prop", condition: { type: "GENRE", genre: "ETC", count: 2 }, description: "기분이 둥실둥실", preview: "118 16 70 176" },
  { id: "hat-party", name: "파티 고깔모자", slot: "hat", condition: { type: "GENRE", genre: "ETC", count: 3 }, description: "책 읽기 파티를 열자!", preview: "62 -14 80 76" },

  // ── 전설: 비밀 책장 퍼즐 완성 보상 (puzzles.ts) ──
  { id: "hat-starlight-crown", name: "별빛 왕관", slot: "hat", rarity: "legendary", condition: { type: "PUZZLE", puzzleId: "puzzle-crown" }, description: "첫 비밀 책장 퍼즐을 맞춘 사서의 왕관", preview: "46 0 108 66" },
  { id: "prop-golden-quill", name: "황금 깃펜", slot: "prop", rarity: "legendary", condition: { type: "PUZZLE", puzzleId: "puzzle-quill" }, description: "잃어버린 이야기를 다시 써 내려가는 깃펜", preview: "130 40 66 156" },
  { id: "outfit-starlight-cape", name: "별빛 사서 망토", slot: "outfit", rarity: "legendary", condition: { type: "PUZZLE", puzzleId: "puzzle-cape" }, description: "밤하늘을 담은 대사서의 망토", preview: "36 116 128 84" },

  // ── 주말 특별: 주간 협동 보스 정화 보상 (bosses.ts) ──
  { id: "prop-dust-plush", name: "먼지 뭉치 인형", slot: "prop", rarity: "special", condition: { type: "BOSS", order: 1 }, description: "정화된 먼지 뭉치가 보송보송 인형이 됐어요", preview: "120 124 76 72" },
  { id: "hat-weekend-sunhat", name: "주말 밀짚모자", slot: "hat", rarity: "special", condition: { type: "BOSS", order: 2 }, description: "가족 나들이 가는 주말의 모자", preview: "32 12 136 58" },
  { id: "outfit-picnic-apron", name: "피크닉 앞치마", slot: "outfit", rarity: "special", condition: { type: "BOSS", order: 3 }, description: "온 가족 책 소풍 준비 완료!", preview: "56 120 88 76" },

  // ── 마을: 그 마을에 머무는 동안만 얻는 아이템 (마을 책 n권 · 마을 퀘스트 · 마을 보스, towns.ts) ──
  { id: "hat-book-cap", name: "책 지붕 모자", slot: "hat", condition: { type: "REGION", regionId: "region-library", count: 2 }, description: "도서관 책장에서 꺼낸 펼친 책 모자", preview: "40 14 124 64" },
  { id: "prop-star-lantern", name: "별빛 손등불", slot: "prop", rarity: "rare", condition: { type: "QUEST", questId: "q-lib-science" }, description: "도서관 서가를 밝히는 작은 등불", preview: "126 66 76 128" },
  { id: "outfit-librarian-badge", name: "별빛 사서 배지", slot: "outfit", rarity: "legendary", condition: { type: "TOWN_BOSS", regionId: "region-library" }, description: "먼지 대왕을 정화한 사서의 배지", preview: "70 126 60 64" },
  { id: "hat-ink-bandana", name: "먹물 두건", slot: "hat", condition: { type: "REGION", regionId: "region-ink-village", count: 2 }, description: "먹물 마을 수인족이 즐겨 쓰는 두건", preview: "40 14 132 72" },
  { id: "prop-ink-brush", name: "먹물 붓", slot: "prop", rarity: "rare", condition: { type: "QUEST", questId: "q-ink-art" }, description: "한 번 그으면 색이 번지는 마법 붓", preview: "130 84 66 110" },
  { id: "outfit-lantern-necklace", name: "색동 등불 목걸이", slot: "outfit", rarity: "legendary", condition: { type: "TOWN_BOSS", regionId: "region-ink-village" }, description: "먹물 도깨비가 고마워서 준 등불 목걸이", preview: "56 118 88 52" },
  { id: "hat-cloud-beanie", name: "구름 모자", slot: "hat", condition: { type: "REGION", regionId: "region-cloud-observatory", count: 2 }, description: "천문대 구름을 한 움큼 떼어 만든 모자", preview: "40 8 120 64" },
  { id: "prop-telescope", name: "꼬마 망원경", slot: "prop", rarity: "rare", condition: { type: "QUEST", questId: "q-obs-science" }, description: "멀리 있는 별 이야기도 또렷이", preview: "120 80 90 116" },
  { id: "face-star-stickers", name: "별 볼 스티커", slot: "face", rarity: "legendary", condition: { type: "TOWN_BOSS", regionId: "region-cloud-observatory" }, description: "먹구름이 걷힌 밤하늘의 별 두 개", preview: "40 80 120 44" },
];

/** 원래 희귀도 (전설·특별은 위에서 지정) */
const RARE = new Set(["bg-library", "hat-astronaut", "bg-castle", "outfit-wizard", "hat-crown"]);

const SVG_BY_ID: Record<string, string> = { ...BACKGROUND_SVG, ...HAT_SVG, ...FACE_SVG, ...OUTFIT_SVG, ...PROP_SVG, ...LEGENDARY_SVG, ...TOWN_SVG };

export const ITEMS: ItemDef[] = DEFS.map(({ preview, rarity, ...d }) => {
  const frame = d.slot === "background" ? BACKGROUND_FRAME : CHARACTER_FRAME;
  return {
    ...d,
    rarity: rarity ?? (RARE.has(d.id) ? "rare" : "common"),
    asset: { viewBox: frame, svgContent: SVG_BY_ID[d.id] },
    previewViewBox: preview ?? frame,
  };
});

export const SLOTS: { id: Slot; label: string; emoji: string }[] = [
  { id: "background", label: "배경", emoji: "🏞️" },
  { id: "hat", label: "모자", emoji: "🎩" },
  { id: "face", label: "얼굴", emoji: "👓" },
  { id: "outfit", label: "의상", emoji: "👕" },
  { id: "prop", label: "소품", emoji: "🪄" },
];
