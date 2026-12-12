"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ANCHOR_PIVOTS, getItemSafe, getSceneSafe } from "@/data/catalog";
import type { CharacterDefinition, Equipped, HybridAsset, WearableSlot } from "@/lib/types";
import { cachedPixelArt, hashString, inlineImage, peekPixelArt, pixelizeScene, pixelizeSprite } from "@/lib/pixel/pixelize";

// ─────────────────────────────────────────────
// 도트 그림 컴포넌트
//  모든 그림은 lib/pixel/pixelize.ts 로 작은 도트 이미지가 된 뒤 image-rendering: pixelated 로 확대됩니다.
//  도트 이미지가 준비되기 전(또는 canvas 를 쓸 수 없을 때)은 crispEdges 벡터로 대신 그립니다.
// ─────────────────────────────────────────────

/** 캐릭터 도트 격자: 좌표계 -12 -20 224 224 → 64 x 64 도트 */
export const CHARACTER_VIEWBOX = "-12 -20 224 224";
const CHARACTER_GRID = 64;
const UNITS_PER_DOT = 224 / CHARACTER_GRID;
/** 장면(배경) 도트 격자: 400 x 240 → 160 x 96 도트 */
const SCENE_GRID = { w: 160, h: 96 };

function usePixelArt(key: string, make: () => Promise<string[]>): string[] | null {
  const [urls, setUrls] = useState<string[] | null>(() => peekPixelArt(key));
  const makeRef = useRef(make);
  makeRef.current = make;
  useEffect(() => {
    const ready = peekPixelArt(key);
    if (ready) return setUrls(ready);
    let alive = true;
    setUrls(null);
    cachedPixelArt(key, () => makeRef.current())
      .then((u) => alive && setUrls(u))
      .catch(() => alive && setUrls(null)); // 실패하면 벡터로 계속 보여줌
    return () => {
      alive = false;
    };
  }, [key]);
  return urls;
}

function parseViewBox(vb: string) {
  const [x, y, width, height] = vb.split(/[\s,]+/).map(Number);
  return { x, y, width, height };
}

/** 에셋 → <svg> 안쪽 마크업 (이미지 에셋은 data URL 로 바꿔 넣고, 실패하면 SVG 로 대체) */
async function assetMarkup(asset: HybridAsset): Promise<string> {
  if (asset.imageUrl) {
    const data = await inlineImage(asset.imageUrl);
    if (data) {
      const b = asset.imageBox ?? parseViewBox(asset.viewBox);
      return `<image href="${data}" x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" preserveAspectRatio="xMidYMid meet"/>`;
    }
  }
  return asset.svgContent ?? "";
}
/** 벡터 대체 그림용 (동기) */
const vectorMarkup = (asset: HybridAsset) => asset.svgContent ?? "";

const PX_STYLE: CSSProperties = { imageRendering: "pixelated" };

function VectorFallback({ viewBox, markup, fit = "meet", className }: { viewBox: string; markup: string; fit?: "meet" | "slice"; className?: string }) {
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio={`xMidYMid ${fit}`}
      shapeRendering="crispEdges"
      className={className}
      aria-hidden
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}

// ── 캐릭터 (+ 착용 아이템) ─────────────────────

function wearTransform(character: CharacterDefinition, slot: WearableSlot): string | null {
  const { x, y, scale } = { x: 0, y: 0, scale: 1, ...character.anchorOffsets[slot] };
  if (x === 0 && y === 0 && scale === 1) return null;
  const p = ANCHOR_PIVOTS[slot];
  return `translate(${p.x + x} ${p.y + y}) scale(${scale}) translate(${-p.x} ${-p.y})`;
}

type Face = "faceIdle" | "faceBlink" | "faceHappy";

/** 레이어 순서: 몸(back) → 의상 → 머리(front) → 표정 → 얼굴장식 → 모자 → 소품 */
async function characterMarkup(character: CharacterDefinition, equipped: Partial<Equipped>, face: Face): Promise<string> {
  const toMarkup = assetMarkup;
  const wear = async (slot: WearableSlot) => {
    const item = getItemSafe(equipped[slot] ?? null);
    if (!item || item.slot !== slot) return ""; // 삭제됐거나 잘못된 아이템은 그리지 않음
    const t = wearTransform(character, slot);
    const inner = await toMarkup(item.asset);
    return t ? `<g transform="${t}">${inner}</g>` : inner;
  };
  const { layers } = character;
  const parts = await Promise.all([
    toMarkup(layers.back),
    wear("outfit"),
    toMarkup(layers.front),
    toMarkup(layers[face] ?? layers.faceIdle),
    wear("face"),
    wear("hat"),
    wear("prop"),
  ]);
  return parts.join("");
}

function vectorCharacter(character: CharacterDefinition, equipped: Partial<Equipped>, face: Face): string {
  const { layers } = character;
  const wear = (slot: WearableSlot) => {
    const item = getItemSafe(equipped[slot] ?? null);
    if (!item || item.slot !== slot) return "";
    const t = wearTransform(character, slot);
    return t ? `<g transform="${t}">${vectorMarkup(item.asset)}</g>` : vectorMarkup(item.asset);
  };
  return [vectorMarkup(layers.back), wear("outfit"), vectorMarkup(layers.front), vectorMarkup(layers[face] ?? layers.faceIdle), wear("face"), wear("hat"), wear("prop")].join("");
}

/**
 * 도트 캐릭터. 평소엔 2프레임으로 숨쉬고 가끔 눈을 깜빡이며, happy 면 웃는 얼굴.
 * dance 값이 바뀔 때마다 한 번 춤을 춥니다(폴짝 + 좌우 뒤집기).
 */
export function PixelCharacter({
  character,
  equipped,
  happy = false,
  dance = 0,
  idle = true,
  className = "",
  dim = false,
}: {
  character: CharacterDefinition;
  equipped: Partial<Equipped>;
  happy?: boolean;
  dance?: number;
  idle?: boolean;
  className?: string;
  /** 잠긴 캐릭터: 실루엣처럼 어둡게 */
  dim?: boolean;
}) {
  const eq = { hat: equipped.hat ?? null, face: equipped.face ?? null, outfit: equipped.outfit ?? null, prop: equipped.prop ?? null };
  const key = `char:${character.id}:${eq.hat}:${eq.face}:${eq.outfit}:${eq.prop}`;
  const urls = usePixelArt(key, async () => {
    const src = (markup: string) => ({ markup, viewBox: CHARACTER_VIEWBOX, w: CHARACTER_GRID, h: CHARACTER_GRID });
    const faces: Face[] = ["faceIdle", "faceBlink", "faceHappy"];
    const markups = await Promise.all(faces.map((f) => characterMarkup(character, eq, f)));
    const out = await Promise.all(markups.map((m) => pixelizeSprite(src(m), { outline: true })));
    return out.map((u) => u[0]);
  });

  const filter = dim ? "brightness(0.25) saturate(0)" : undefined;
  const body = urls ? (
    <span className="relative block h-full w-full">
      <img src={happy ? urls[2] : urls[0]} alt="" draggable={false} className="absolute inset-0 h-full w-full object-contain" style={{ ...PX_STYLE, filter }} />
      {!happy && idle && !dim && <img src={urls[1]} alt="" draggable={false} className="anim-px-blink absolute inset-0 h-full w-full object-contain" style={PX_STYLE} />}
    </span>
  ) : (
    <VectorFallback viewBox={CHARACTER_VIEWBOX} markup={vectorCharacter(character, eq, happy ? "faceHappy" : "faceIdle")} className="h-full w-full" />
  );

  return (
    <span role="img" aria-label={character.name} className={`relative block ${className}`}>
      <span key={dance} className={`block h-full w-full ${dance ? "anim-px-dance" : ""}`}>
        <span className={`block h-full w-full ${idle && !dim ? "anim-px-bob" : ""}`}>{body}</span>
      </span>
    </span>
  );
}

// ── 아이템 썸네일 ──────────────────────────────

export function PixelItem({ itemId, className = "", locked = false }: { itemId: string; className?: string; locked?: boolean }) {
  const item = getItemSafe(itemId);
  const isBg = item?.slot === "background";
  const vb = item ? parseViewBox(item.previewViewBox) : { width: 1, height: 1 };
  const unit = isBg ? 400 / SCENE_GRID.w : UNITS_PER_DOT;
  const w = Math.max(8, Math.round(vb.width / unit));
  const h = Math.max(8, Math.round(vb.height / unit));
  const urls = usePixelArt(`item:${itemId}:${w}x${h}`, async () => {
    if (!item) return [];
    return pixelizeSprite({ markup: await assetMarkup(item.asset), viewBox: item.previewViewBox, w, h, fit: isBg ? "slice" : "meet" }, { outline: !isBg, lineArt: true });
  });
  if (!item) return null;
  const fit = isBg ? "object-cover" : "object-contain";
  if (!urls || !urls.length) return <VectorFallback viewBox={item.previewViewBox} markup={vectorMarkup(item.asset)} fit={isBg ? "slice" : "meet"} className={className} />;
  return <img src={locked ? urls[1] : urls[0]} alt="" draggable={false} className={`${fit} ${className}`} style={PX_STYLE} />;
}

// ── 아무 에셋이나 도트 스프라이트로 ─────────────────

export function PixelSprite({
  asset,
  grid,
  outline = true,
  className = "",
  cacheKey,
}: {
  asset: HybridAsset;
  /** 격자 크기 (도트 수) */
  grid: { w: number; h: number };
  outline?: boolean;
  className?: string;
  cacheKey: string;
}) {
  const urls = usePixelArt(`sprite:${cacheKey}:${grid.w}x${grid.h}`, async () =>
    pixelizeSprite({ markup: await assetMarkup(asset), viewBox: asset.viewBox, w: grid.w, h: grid.h }, { outline }),
  );
  if (!urls) return <VectorFallback viewBox={asset.viewBox} markup={vectorMarkup(asset)} className={className} />;
  return <img src={urls[0]} alt="" draggable={false} className={`object-contain ${className}`} style={PX_STYLE} />;
}

// ── 색을 되찾는 장면 (도서관 · 마을) ────────────────

/**
 * level = 색이 돌아온 그룹 수 (0 = 흑백 도트 선화, groups.length = 완전한 컬러).
 * 단계가 오르면 새 그림이 서서히 겹쳐지고 빛이 한 번 쓸고 지나갑니다.
 */
export function PixelScene({ sceneId, level, className = "", children }: { sceneId: string; level: number; className?: string; children?: ReactNode }) {
  const scene = getSceneSafe(sceneId);
  const key = `scene:${scene.id}:${hashString(scene.groups.map((g) => g.svgContent ?? g.imageUrl ?? "").join("|"))}`;
  const urls = usePixelArt(key, async () => {
    const markups = await Promise.all(scene.groups.map(assetMarkup));
    return pixelizeScene(markups, scene.viewBox, SCENE_GRID.w, SCENE_GRID.h);
  });
  const lv = Math.max(0, Math.min(scene.groups.length, level));
  const prev = useRef(lv);
  const [sweep, setSweep] = useState(0);
  useEffect(() => {
    if (lv > prev.current) setSweep((n) => n + 1);
    prev.current = lv;
  }, [lv]);

  return (
    <div className={`absolute inset-0 overflow-hidden bg-[#F4EFE6] ${className}`}>
      {urls ? (
        urls.map((u, i) => (
          <img
            key={i}
            src={u}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-[1600ms] ease-out"
            style={{ ...PX_STYLE, opacity: i === lv ? 1 : 0 }}
          />
        ))
      ) : (
        <VectorFallback
          viewBox={scene.viewBox}
          markup={scene.groups.map(vectorMarkup).join("")}
          fit="slice"
          className="absolute inset-0 h-full w-full"
        />
      )}
      {lv === scene.groups.length && lv > 0 && <Twinkles />}
      {sweep > 0 && <div key={sweep} className="anim-restore pointer-events-none absolute inset-0" />}
      {children}
    </div>
  );
}

/** 완전히 복원된 장면 위에서 반짝이는 도트 별 */
const TWINKLES = [
  [8, 22, 0],
  [30, 14, 0.5],
  [70, 16, 1.1],
  [92, 26, 0.3],
  [18, 58, 0.8],
  [84, 62, 1.4],
];
function Twinkles() {
  return (
    <>
      {TWINKLES.map(([x, y, d], i) => (
        <span
          key={i}
          className="anim-twinkle pointer-events-none absolute h-3 w-3"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            animationDelay: `${d}s`,
            background: "#FFF1B3",
            clipPath: "polygon(33% 0, 67% 0, 67% 33%, 100% 33%, 100% 67%, 67% 67%, 67% 100%, 33% 100%, 33% 67%, 0 67%, 0 33%, 33% 33%)",
          }}
        />
      ))}
    </>
  );
}

// ── 2x2 비밀 퍼즐 ──────────────────────────────

/** 모은 조각 수만큼 사분면에 색이 돌아오는 퍼즐 판 (조각 순서: 왼위 → 오른위 → 왼아래 → 오른아래) */
export function PixelPuzzle({ asset, pieces, cacheKey, className = "" }: { asset: HybridAsset; pieces: number; cacheKey: string; className?: string }) {
  const urls = usePixelArt(`puzzle:${cacheKey}`, async () =>
    pixelizeSprite({ markup: await assetMarkup(asset), viewBox: asset.viewBox, w: 48, h: 48 }, { lineArt: true }),
  );
  return (
    <div className={`grid grid-cols-2 gap-[3px] bg-[#3B2A20] p-[3px] ${className}`}>
      {[0, 1, 2, 3].map((q) => {
        const on = q < pieces;
        const url = urls ? urls[on ? 0 : 1] : null;
        return (
          <div
            key={q}
            className={`relative aspect-square ${on ? "anim-pop" : ""}`}
            style={{
              ...PX_STYLE,
              backgroundColor: on ? "#FFF1B3" : "#DCD4CE",
              backgroundImage: url ? `url(${url})` : undefined,
              backgroundSize: "200% 200%",
              backgroundPosition: `${q % 2 ? "100%" : "0%"} ${q > 1 ? "100%" : "0%"}`,
            }}
          >
            {!on && <span className="absolute inset-0 flex items-center justify-center text-lg text-[#4A4248]/70">?</span>}
          </div>
        );
      })}
    </div>
  );
}
