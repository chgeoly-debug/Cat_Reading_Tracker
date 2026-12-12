import type { PuzzleDefinition } from "../../lib/types";
import { LEGENDARY_SVG } from "./art/legendary";

// ─────────────────────────────────────────────
// 2x2 비밀 책장 퍼즐
//  - 조각은 보상받은 책 1권당 1개 (익인족 파트너 + 과학/문학이면 +1, 정령족 +1)
//  - 퍼즐은 순서대로 채워지며, 4조각이 모이면 rewardItemId 전설 아이템이 열립니다.
//  - 그림은 보상 아이템을 책장 배경 위에 크게 그린 것 (좌표계 0 0 200 200)
// ─────────────────────────────────────────────

function picture(bg: string, accent: string, itemId: string, box: string) {
  const [x, y, w, h] = box.split(" ").map(Number);
  const size = Math.max(w, h);
  const vb = `${x + w / 2 - size / 2} ${y + h / 2 - size / 2} ${size} ${size}`;
  return {
    viewBox: "0 0 200 200",
    svgContent: `
      <rect width="200" height="200" fill="${bg}"/>
      <path d="M0 150 H200 V200 H0 Z" fill="#8B5A2B"/>
      ${[16, 46, 76, 106, 136, 166].map((bx, i) => `<rect x="${bx}" y="${118 - (i % 3) * 6}" width="18" height="${32 + (i % 3) * 6}" fill="${i % 2 ? accent : "#FFF4E0"}" stroke="#3B2A20" stroke-width="2"/>`).join("")}
      <circle cx="100" cy="92" r="66" fill="#FFF1B3" opacity=".6"/>
      <svg x="20" y="12" width="160" height="160" viewBox="${vb}">${LEGENDARY_SVG[itemId] ?? ""}</svg>`,
  };
}

export const PUZZLES: PuzzleDefinition[] = [
  { id: "puzzle-crown", name: "왕관의 책장", rewardItemId: "hat-starlight-crown", picture: picture("#3D4F8A", "#F9D56E", "hat-starlight-crown", "46 0 108 66") },
  { id: "puzzle-quill", name: "깃펜의 책장", rewardItemId: "prop-golden-quill", picture: picture("#2F6F8F", "#F28C38", "prop-golden-quill", "130 40 66 156") },
  { id: "puzzle-cape", name: "망토의 책장", rewardItemId: "outfit-starlight-cape", picture: picture("#6B4C9A", "#86C5F0", "outfit-starlight-cape", "36 116 128 84") },
];
