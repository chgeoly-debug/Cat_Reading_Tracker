import { getItemSafe } from "@/data/catalog";
import { HybridAssetRenderer } from "@/components/asset/HybridAssetRenderer";

/** 아이템 하나만 잘라서 보여주는 썸네일 (없는 id 면 아무것도 그리지 않음) */
export function ItemPreview({ itemId, className }: { itemId: string; className?: string }) {
  const item = getItemSafe(itemId);
  if (!item) return null;
  const isBg = item.slot === "background";
  return <HybridAssetRenderer asset={item.asset} viewBox={item.previewViewBox} fit={isBg ? "slice" : "meet"} shadow={!isBg} className={className} />;
}
