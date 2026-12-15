import type { CharacterDefinition, WearableSlot } from "../../lib/types";
import { DRAGON_ART, LUMI_ART, MOMO_ART, OWL_ART, TORI_ART } from "./art/characters";
import { CHARACTER_FRAME } from "./items";

// ─────────────────────────────────────────────
// 캐릭터 마스터 데이터
//  - 모든 캐릭터는 CHARACTER_FRAME(0 0 200 200) 좌표계에 그립니다.
//  - 착용 아이템은 기준 캐릭터 '모모'에 맞춰 그려져 있으므로,
//    머리·눈·목 위치가 다른 캐릭터는 anchorOffsets 로 보정합니다.
//  - 첫 번째 캐릭터가 기본 캐릭터입니다. (DEFAULT_CHARACTER_ID)
//  - 종족 대표 사서는 condition { type: "TRIBE" }: 그 종족을 고르거나 영입하면 합류합니다.
//    그 밖의 캐릭터(손님 사서)는 평소처럼 권수 조건으로 열립니다.
//  - 메인 캐릭터 1명 + 파트너 1명이 함께 화면에 나옵니다.
//    메인 = 종족 보너스(tribes.ts), 파트너 = passive (책 1권마다 더해지는 보상, 수치는 여기서 조절)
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

const layers = (art: { back: string; front: string; faceIdle: string; faceBlink: string; faceHappy: string }) => ({
  back: { viewBox: CHARACTER_FRAME, svgContent: art.back },
  front: { viewBox: CHARACTER_FRAME, svgContent: art.front },
  faceIdle: { viewBox: CHARACTER_FRAME, svgContent: art.faceIdle },
  faceBlink: { viewBox: CHARACTER_FRAME, svgContent: art.faceBlink },
  faceHappy: { viewBox: CHARACTER_FRAME, svgContent: art.faceHappy },
});

export const CHARACTERS: CharacterDefinition[] = [
  {
    id: "momo",
    name: "치즈냥 모모",
    species: "아기 고양이",
    description: "하늘색 리본을 단 치즈 아기 고양이. 별빛 중앙 도서관의 꼬마 사서",
    tribe: "cat",
    condition: { type: "TRIBE" },
    accentColor: "#F7A65A",
    layers: layers(MOMO_ART),
    anchorOffsets: {}, // 기준 캐릭터
    passive: { name: "냥냥 응원", description: "어떤 책이든 별사탕 +1", candy: 1 },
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
    description: "궁금한 건 못 참는 익인족 과학 박사",
    tribe: "winged",
    specialtyGenre: "SCIENCE",
    condition: { type: "TRIBE" },
    accentColor: "#86C5F0",
    layers: layers(OWL_ART),
    anchorOffsets: {
      hat: { x: 0, y: 19, scale: 0.92 },
      face: { x: 0, y: 12, scale: 1.08 },
      outfit: { x: 0, y: 4, scale: 1.12 },
      prop: { x: 8, y: 0, scale: 1 },
    },
    passive: { name: "부엉 탐구", description: "과학 책이면 퍼즐 조각 +1", genres: ["SCIENCE"], pieces: 1 },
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
    description: "이야기를 들으면 날개가 파닥이는 익인족 손님 사서",
    tribe: "winged",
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
    passive: { name: "이야기 불꽃", description: "문학 책이면 마을 보스 데미지 +1", genres: ["LITERATURE"], damage: 1 },
    cheers: [
      "옛날 옛날에~ 다음 이야기 들려줘! 🐉",
      "동화책을 읽으면 내 날개가 파닥파닥!",
      "주인공은 어떻게 됐을까? 너무 궁금해!",
      "이야기 속으로 같이 날아가자! ✨",
    ],
  },
  {
    id: "tori",
    name: "레서판다 토리",
    species: "레서판다",
    description: "먹물 마을에서 온 수인족 사서. 옛이야기와 그림을 사랑해요",
    tribe: "beast",
    specialtyGenre: "HISTORY",
    condition: { type: "TRIBE" },
    accentColor: "#D9682B",
    layers: layers(TORI_ART),
    anchorOffsets: {
      hat: { x: 0, y: 3, scale: 1 },
      face: { x: 0, y: 4, scale: 1 },
      outfit: { x: 0, y: 2, scale: 1 },
    },
    passive: { name: "먹물 붓질", description: "역사·예술 책이면 먹물 +1", genres: ["HISTORY", "ART"], ink: 1 },
    cheers: [
      "옛날 사람들은 어떻게 살았을까? 같이 알아보자!",
      "그림책 한 장에도 이야기가 숨어 있어 🎨",
      "책을 읽을 때마다 먹물 마을에 색이 돌아와!",
      "토리 꼬리처럼 줄무늬 가득한 하루!",
    ],
  },
  {
    id: "lumi",
    name: "책갈피 정령 루미",
    species: "책갈피 정령",
    description: "책 12권의 온기로 깨어난 히든 정령족. 읽던 곳을 기억해 줘요",
    tribe: "spirit",
    condition: { type: "TRIBE" },
    accentColor: "#B8A2E3",
    layers: layers(LUMI_ART),
    anchorOffsets: {
      hat: { x: 0, y: 6, scale: 0.8 },
      face: { x: 0, y: 8, scale: 0.75 },
      outfit: { x: 0, y: -4, scale: 0.8 },
      prop: { x: -6, y: 0, scale: 1 },
    },
    passive: { name: "책갈피 기억", description: "어떤 책이든 메인 캐릭터 친밀도 +2", mainXp: 2 },
    cheers: [
      "네가 읽은 곳, 내가 꼭 기억할게 🔖",
      "책장 사이에서 반짝반짝 깨어났어!",
      "한 권 더 읽으면 세상이 한 뼘 더 빛나 ✨",
    ],
  },
];

export const DEFAULT_CHARACTER_ID = CHARACTERS[0].id;
