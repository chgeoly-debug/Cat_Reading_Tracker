import type { HybridAsset, StageDefinition } from "../../lib/types";
import { STAGE_DECOR_GARLAND, STAGE_DECOR_LAMP, STAGE_DECOR_SPARKLE, STAGE_DECOR_SUNBEAM, WORLD_LIBRARY_BASE } from "./art/world";
import { BACKGROUND_FRAME } from "./items";

// ─────────────────────────────────────────────
// 세계관 '냥이 도서관' 스테이지
//  - 배경 슬롯에 아무것도 입히지 않으면 이 세계관 배경이 보입니다.
//  - 누적 승인 권수가 늘수록 흑백이던 도서관에 색이 돌아오고(saturation), 장식이 하나씩 더해집니다.
//  - 순서대로 정렬해 두세요. 열린 단계 중 마지막이 '현재 단계'입니다.
// ─────────────────────────────────────────────

export const WORLD_BASE_ASSET: HybridAsset = { viewBox: BACKGROUND_FRAME, svgContent: WORLD_LIBRARY_BASE };

const decor = (svgContent: string): HybridAsset => ({ viewBox: BACKGROUND_FRAME, svgContent });

export const STAGES: StageDefinition[] = [
  {
    id: "stage-sleeping",
    name: "잠든 도서관",
    description: "색을 잃고 잠들어 버린 도서관. 책을 읽으면 다시 깨어나요.",
    condition: { type: "FREE" },
    saturation: 0,
    brightness: 0.92,
  },
  {
    id: "stage-lamp",
    name: "불 켜진 도서관",
    description: "첫 책이 램프에 불을 밝혔어요.",
    condition: { type: "TOTAL", count: 1 },
    saturation: 0.25,
    brightness: 0.96,
    decoration: decor(STAGE_DECOR_LAMP),
  },
  {
    id: "stage-sunbeam",
    name: "햇살 드는 창가",
    description: "창문으로 햇살이 들고 화분에 꽃이 피었어요.",
    condition: { type: "TOTAL", count: 3 },
    saturation: 0.5,
    brightness: 1,
    decoration: decor(STAGE_DECOR_SUNBEAM),
  },
  {
    id: "stage-garland",
    name: "알록달록 서가",
    description: "책장마다 색이 돌아오고 가랜드가 걸렸어요.",
    condition: { type: "TOTAL", count: 6 },
    saturation: 0.78,
    brightness: 1.02,
    decoration: decor(STAGE_DECOR_GARLAND),
  },
  {
    id: "stage-dream",
    name: "반짝이는 꿈의 도서관",
    description: "도서관이 완전히 되살아났어요! 책들이 둥둥 떠다녀요.",
    condition: { type: "TOTAL", count: 10 },
    saturation: 1,
    brightness: 1.04,
    decoration: decor(STAGE_DECOR_SPARKLE),
  },
];
