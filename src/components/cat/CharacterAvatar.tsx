"use client";

import { ANCHOR_PIVOTS, getItemSafe } from "@/data/catalog";
import type { CharacterDefinition, Equipped, WearableSlot } from "@/lib/types";
import { AssetLayer, SharedDefs } from "@/components/asset/HybridAssetRenderer";

/** 착용 아이템 한 부위: 캐릭터의 anchorOffsets 를 기준점(pivot) 중심으로 자동 적용 */
function WearLayer({ character, slot, itemId }: { character: CharacterDefinition; slot: WearableSlot; itemId: string | null }) {
  const item = getItemSafe(itemId);
  if (!item || item.slot !== slot) return null; // 삭제됐거나 잘못된 아이템은 그리지 않음
  const { x, y, scale } = { x: 0, y: 0, scale: 1, ...character.anchorOffsets[slot] };
  const p = ANCHOR_PIVOTS[slot];
  const transform = x === 0 && y === 0 && scale === 1 ? undefined : `translate(${p.x + x} ${p.y + y}) scale(${scale}) translate(${-p.x} ${-p.y})`;
  return (
    <g transform={transform} data-slot={slot}>
      <AssetLayer asset={item.asset} shadow />
    </g>
  );
}

/**
 * 캐릭터 + 착용 아이템 (배경 제외)
 * 레이어 순서: 몸(back) → 의상 → 머리(front) → 표정 → 얼굴장식 → 모자 → 소품
 */
export function CharacterAvatar({
  character,
  equipped,
  happy = false,
  className,
}: {
  character: CharacterDefinition;
  equipped: Partial<Equipped>;
  happy?: boolean;
  className?: string;
}) {
  const { layers } = character;
  return (
    <svg viewBox="-10 -20 220 222" className={className} role="img" aria-label={character.name}>
      <SharedDefs />
      <AssetLayer asset={layers.back} shadow />
      <WearLayer character={character} slot="outfit" itemId={equipped.outfit ?? null} />
      <AssetLayer asset={layers.front} shadow />
      <AssetLayer asset={happy ? layers.faceHappy : layers.faceIdle} />
      <WearLayer character={character} slot="face" itemId={equipped.face ?? null} />
      <WearLayer character={character} slot="hat" itemId={equipped.hat ?? null} />
      <WearLayer character={character} slot="prop" itemId={equipped.prop ?? null} />
    </svg>
  );
}
