import type { CharacterDefinition, WearableSlot } from "../../lib/types";
import { DRAGON_ART, MOMO_ART, OWL_ART } from "./art/characters";
import { CHARACTER_FRAME } from "./items";

// ─────────────────────────────────────────────
// 캐릭터 마스터 데이터
//  - 모든 캐릭터는 CHARACTER_FRAME(0 0 200 200) 좌표계에 그립니다.
//  - 착용 아이템은 기준 캐릭터 '모모'에 맞춰 그려져 있으므로,
//    머리·눈·목 위치가 다른 캐릭터는 anchorOffsets 로 보정합니다.
//  - 첫 번째 캐릭터가 기본 캐릭터입니다. (DEFAULT_CHARACTER_ID)
// ─────────────────────────────────────────────

/**
 * 부위별 기준점 (기준 캐릭터 '모모' 좌표). anchorOffsets 의 scale 은 이 점을 중심으로 적용되고,
 * x/y 는 이 점을 옮기는 양입니다. 예) 머리가 12만큼 아래에 있는 캐릭터 → hat: { y: 12 }
 */
export const ANCHOR_PIVOTS: Record<WearableSlot, { x: number; y: number }> = {
  hat: { x: 100, y: 50 }, // 정수리
  face: { x: 100, y: 88 }, // 두 눈 사이
  outfit: { x: 100, y: 140 }, // 목 아래 가슴
  prop: { x: 150, y: 160 }, // 오른쪽 앞발 옆
};

const layers = (art: { back: string; front: string; faceIdle: string; faceHappy: string }) => ({
  back: { viewBox: CHARACTER_FRAME, svgContent: art.back },
  front: { viewBox: CHARACTER_FRAME, svgContent: art.front },
  faceIdle: { viewBox: CHARACTER_FRAME, svgContent: art.faceIdle },
  faceHappy: { viewBox: CHARACTER_FRAME, svgContent: art.faceHappy },
});

export const CHARACTERS: CharacterDefinition[] = [
  {
    id: "momo",
    name: "치즈냥 모모",
    species: "고양이",
    description: "책 냄새를 제일 좋아하는 냥이 책방의 주인",
    condition: { type: "FREE" },
    accentColor: "#F7A65A",
    layers: layers(MOMO_ART),
    anchorOffsets: {}, // 기준 캐릭터
    cheers: [
      "책 읽는 너, 정말 멋져! 📚",
      "냥~ 같이 책 읽자옹! 🐾",
      "한 장 한 장 넘길 때마다 쑥쑥 자라는 중이야!",
      "다 읽으면 나한테 꼭 이야기해 줘!",
      "너랑 책 읽는 시간이 제일 좋아 💛",
    ],
  },
  {
    id: "owl-dr-bu",
    name: "부엉이 부박사",
    species: "부엉이",
    description: "궁금한 건 못 참는 숲속 과학 박사",
    specialtyGenre: "SCIENCE",
    condition: { type: "GENRE", genre: "SCIENCE", count: 2 },
    accentColor: "#86C5F0",
    layers: layers(OWL_ART),
    anchorOffsets: {
      hat: { x: 0, y: 19, scale: 0.92 },
      face: { x: 0, y: 12, scale: 1.08 },
      outfit: { x: 0, y: 4, scale: 1.12 },
      prop: { x: 8, y: 0, scale: 1 },
    },
    cheers: [
      "부엉! 오늘은 어떤 비밀을 발견할까? 🔬",
      "궁금한 게 생기면 책에게 물어보자!",
      "관찰하고, 생각하고, 또 읽고! 부엉~",
      "과학책을 읽으면 내 깃털이 반짝반짝해져!",
    ],
  },
  {
    id: "dragon-coco",
    name: "아기용 코코",
    species: "아기용",
    description: "이야기를 들으면 날개가 파닥이는 꼬마 용",
    specialtyGenre: "LITERATURE",
    condition: { type: "GENRE", genre: "LITERATURE", count: 2 },
    accentColor: "#B8A2E3",
    layers: layers(DRAGON_ART),
    anchorOffsets: {
      hat: { x: 0, y: 2, scale: 0.94 },
      face: { x: 0, y: -4, scale: 0.92 },
      outfit: { x: 0, y: -6, scale: 0.98 },
      prop: { x: 0, y: 2, scale: 1 },
    },
    cheers: [
      "옛날 옛날에~ 다음 이야기 들려줘! 🐉",
      "동화책을 읽으면 내 날개가 파닥파닥!",
      "주인공은 어떻게 됐을까? 너무 궁금해!",
      "이야기 속으로 같이 날아가자! ✨",
    ],
  },
];

export const DEFAULT_CHARACTER_ID = CHARACTERS[0].id;
