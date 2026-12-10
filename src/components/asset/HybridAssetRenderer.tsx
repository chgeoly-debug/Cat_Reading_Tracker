"use client";

import { useState, type CSSProperties } from "react";
import { SHARED_SVG_DEFS, TOKENS } from "@/data/catalog";
import type { HybridAsset } from "@/lib/types";

function parseViewBox(vb: string) {
  const [x, y, width, height] = vb.split(/[\s,]+/).map(Number);
  return { x, y, width, height };
}

/** <svg> 안에 넣는 레이어용: 이미지 우선, 실패하면 SVG 로 대체 */
export function AssetLayer({ asset, shadow = false }: { asset: HybridAsset; shadow?: boolean }) {
  const [imageFailed, setImageFailed] = useState(false);
  const useImage = !!asset.imageUrl && !imageFailed;
  if (!useImage && !asset.svgContent) return null;

  const box = asset.imageBox ?? parseViewBox(asset.viewBox);
  return (
    <g className="nb-asset" filter={shadow ? `url(#${TOKENS.shadow.id})` : undefined}>
      {useImage ? (
        <image
          href={asset.imageUrl}
          x={box.x}
          y={box.y}
          width={box.width}
          height={box.height}
          preserveAspectRatio="xMidYMid meet"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <g dangerouslySetInnerHTML={{ __html: asset.svgContent! }} />
      )}
    </g>
  );
}

/** 공통 필터(드롭섀도우)를 담은 <defs>. 레이어를 쓰는 <svg> 마다 한 번 넣어 주세요. */
export function SharedDefs() {
  return <defs dangerouslySetInnerHTML={{ __html: SHARED_SVG_DEFS }} />;
}

/**
 * 하나의 에셋을 독립된 <svg> 로 그리기 (배경, 옷장 썸네일 등)
 * viewBox 를 주면 그 영역만 잘라서 보여줍니다.
 */
export function HybridAssetRenderer({
  asset,
  viewBox,
  fit = "meet",
  shadow = false,
  className,
  style,
}: {
  asset: HybridAsset;
  viewBox?: string;
  /** meet: 전체가 보이게, slice: 영역을 꽉 채우게(배경) */
  fit?: "meet" | "slice";
  shadow?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg viewBox={viewBox ?? asset.viewBox} preserveAspectRatio={`xMidYMid ${fit}`} className={className} style={style} aria-hidden>
      {shadow && <SharedDefs />}
      <AssetLayer asset={asset} shadow={shadow} />
    </svg>
  );
}
