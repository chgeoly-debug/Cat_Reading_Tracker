import { ITEM_ART } from "./itemArt";

/** 아이템 하나만 잘라서 보여주는 썸네일 */
export function ItemPreview({ itemId, className }: { itemId: string; className?: string }) {
  const art = ITEM_ART[itemId];
  if (!art) return null;
  const isBg = itemId.startsWith("bg-");
  return (
    <svg viewBox={art.preview} preserveAspectRatio={isBg ? "xMidYMid slice" : "xMidYMid meet"} className={className} aria-hidden>
      {art.art}
    </svg>
  );
}
