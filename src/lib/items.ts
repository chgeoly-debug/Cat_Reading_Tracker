import type { ItemDef, Slot } from "./types";

// ─────────────────────────────────────────────
// 아이템 마스터 데이터 (23종)
//  - 기본/누적 권수 아이템 6종
//  - 분야별 아이템: 과학 4 · 문학 3 · 역사 4 · 예술 3 · 기타 3
// 그림(SVG)은 components/cat/itemArt.tsx 에서 같은 id로 그립니다.
// ─────────────────────────────────────────────

export const ITEMS: ItemDef[] = [
  // ── 기본 & 누적 권수 ──────────────────────
  { id: "bg-room", name: "아늑한 내 방", slot: "background", condition: { type: "FREE" }, description: "냥이가 제일 좋아하는 책 읽는 방" },
  { id: "face-round-glasses", name: "동글 독서 안경", slot: "face", condition: { type: "TOTAL", count: 1 }, description: "첫 책을 다 읽은 기념 안경" },
  { id: "bg-forest", name: "숲속 피크닉", slot: "background", condition: { type: "TOTAL", count: 3 }, description: "햇살 좋은 숲에서 책 읽기" },
  { id: "outfit-scarf", name: "포근한 목도리", slot: "outfit", condition: { type: "TOTAL", count: 5 }, description: "책 다섯 권만큼 따뜻해요" },
  { id: "hat-grad", name: "박사 학사모", slot: "hat", condition: { type: "TOTAL", count: 7 }, description: "이제 냥이는 책 박사!" },
  { id: "bg-library", name: "꿈의 도서관", slot: "background", condition: { type: "TOTAL", count: 10 }, description: "끝없이 펼쳐진 책장" },

  // ── 과학/자연 ────────────────────────────
  { id: "face-goggles", name: "실험 고글", slot: "face", condition: { type: "GENRE", genre: "SCIENCE", count: 1 }, description: "보글보글 실험할 때 필수!" },
  { id: "prop-magnifier", name: "탐험 돋보기", slot: "prop", condition: { type: "GENRE", genre: "SCIENCE", count: 2 }, description: "작은 곤충도 크게 보여요" },
  { id: "bg-space", name: "반짝 우주", slot: "background", condition: { type: "GENRE", genre: "SCIENCE", count: 3 }, description: "별과 행성 사이를 둥둥" },
  { id: "hat-astronaut", name: "우주 헬멧", slot: "hat", condition: { type: "GENRE", genre: "SCIENCE", count: 5 }, description: "우주 비행사 냥이 출동!" },

  // ── 문학/동화 ────────────────────────────
  { id: "hat-flower", name: "꽃 화관", slot: "hat", condition: { type: "GENRE", genre: "LITERATURE", count: 1 }, description: "동화 속 주인공처럼" },
  { id: "prop-wand", name: "요정 지팡이", slot: "prop", condition: { type: "GENRE", genre: "LITERATURE", count: 2 }, description: "이야기에 마법을 걸어요" },
  { id: "outfit-wizard", name: "마법사 망토", slot: "outfit", condition: { type: "GENRE", genre: "LITERATURE", count: 3 }, description: "별이 반짝이는 보라 망토" },

  // ── 역사/사회 ────────────────────────────
  { id: "prop-scroll", name: "옛날 두루마리", slot: "prop", condition: { type: "GENRE", genre: "HISTORY", count: 1 }, description: "옛이야기가 적혀 있어요" },
  { id: "outfit-hanbok", name: "색동 한복", slot: "outfit", condition: { type: "GENRE", genre: "HISTORY", count: 2 }, description: "알록달록 색동 소매" },
  { id: "hat-crown", name: "임금님 왕관", slot: "hat", condition: { type: "GENRE", genre: "HISTORY", count: 3 }, description: "역사 속 임금님이 된 기분" },
  { id: "bg-castle", name: "옛 성 언덕", slot: "background", condition: { type: "GENRE", genre: "HISTORY", count: 5 }, description: "노을 지는 성곽 마을" },

  // ── 예술/만화 ────────────────────────────
  { id: "hat-beret", name: "화가 베레모", slot: "hat", condition: { type: "GENRE", genre: "ART", count: 1 }, description: "멋쟁이 화가의 상징" },
  { id: "prop-palette", name: "무지개 팔레트", slot: "prop", condition: { type: "GENRE", genre: "ART", count: 2 }, description: "어떤 색이든 칠할 수 있어요" },
  { id: "face-heart-glasses", name: "하트 선글라스", slot: "face", condition: { type: "GENRE", genre: "ART", count: 3 }, description: "세상이 핑크빛으로!" },

  // ── 기타 ────────────────────────────────
  { id: "outfit-bowtie", name: "멋쟁이 나비넥타이", slot: "outfit", condition: { type: "GENRE", genre: "ETC", count: 1 }, description: "어디든 갈 준비 완료" },
  { id: "prop-balloon", name: "둥실 풍선", slot: "prop", condition: { type: "GENRE", genre: "ETC", count: 2 }, description: "기분이 둥실둥실" },
  { id: "hat-party", name: "파티 고깔모자", slot: "hat", condition: { type: "GENRE", genre: "ETC", count: 3 }, description: "책 읽기 파티를 열자!" },
];

export const ITEM_MAP: Record<string, ItemDef> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

export const SLOTS: { id: Slot; label: string; emoji: string }[] = [
  { id: "background", label: "배경", emoji: "🏞️" },
  { id: "hat", label: "모자", emoji: "🎩" },
  { id: "face", label: "얼굴", emoji: "👓" },
  { id: "outfit", label: "의상", emoji: "👕" },
  { id: "prop", label: "소품", emoji: "🪄" },
];
