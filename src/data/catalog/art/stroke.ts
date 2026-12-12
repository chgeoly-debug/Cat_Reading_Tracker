// 카툰 스티커 스타일 공통 외곽선 헬퍼 (모든 아이템·장면 SVG 에서 사용)
import { INK, TOKENS } from "../tokens";

export { INK };
/** 기본 외곽선: #2D2A3E, 3px, 둥근 끝·모서리 */
export const S = `stroke="${INK}" stroke-width="${TOKENS.outline.main}" stroke-linecap="round" stroke-linejoin="round"`;
/** 디테일 외곽선 (2px) */
export const SD = `stroke="${INK}" stroke-width="${TOKENS.outline.detail}" stroke-linecap="round" stroke-linejoin="round"`;
/** 채우기 없는 선 */
export const line = (w: number, color: string = INK) => `stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
/** 반짝이 별 (네 갈래) */
export const sparkle = (x: number, y: number, r: number, fill: string, stroke = true) =>
  `<path d="M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${fill}" ${stroke ? SD : ""}/>`;
/** 오각 별 */
export function star5(x: number, y: number, r: number, fill: string, stroke = true): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.48 : r;
    pts.push(`${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${fill}" ${stroke ? SD : ""}/>`;
}
