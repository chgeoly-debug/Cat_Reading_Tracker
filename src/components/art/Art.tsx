"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ANCHOR_PIVOTS, LINEART, getItemSafe, getSceneSafe } from "@/data/catalog";
import type { CharacterDefinition, Equipped, HybridAsset, WearableSlot } from "@/lib/types";

// ─────────────────────────────────────────────
// 그림 컴포넌트 (클래식 스타일: 처음 버전의 그림체)
//  모든 그림은 SVG 벡터 그대로 그려집니다 (부드러운 곡선, 어떤 화면 크기에서도 선명).
//  - 캐릭터·착용 아이템: 은은한 그림자만 (globals.css 의 .sticker)
//  - 아직 못 얻은 아이템: 흐린 흑백 (처음 버전처럼 opacity-40 grayscale)
//  - 색을 잃은 장면(도서관·마을): SVG 필터로 '흑백 선화'(외곽선만 남은 색칠공부)로 바꿔 그림
// ─────────────────────────────────────────────

/** 캐릭터 그림 영역: 좌표계 0 0 200 200 에 모자·풍선이 위로 나올 여유를 더함 */
export const CHARACTER_VIEWBOX = "-12 -20 224 224";

/** 모든 선의 끝과 모서리를 둥글게 (각 요소가 따로 정하지 않았을 때) */
const ROUND = `stroke-linecap="round" stroke-linejoin="round"`;

function parseViewBox(vb: string) {
  const [x, y, width, height] = vb.split(/[\s,]+/).map(Number);
  return { x, y, width, height };
}

/** 에셋 → <svg> 안쪽 마크업 */
function assetMarkup(asset: HybridAsset | undefined): string {
  if (!asset) return "";
  if (asset.imageUrl) {
    const b = asset.imageBox ?? parseViewBox(asset.viewBox);
    return `<image href="${asset.imageUrl}" x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  return asset.svgContent ?? "";
}

function useSvgId(): string {
  return "art" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
}

const hex = (c: string) => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3));
const [LR, LG, LB] = hex(LINEART.line);
const [SR, SG, SB] = hex(LINEART.shade);
const [PR, PG, PB] = hex(LINEART.paper);
/** 밝기 10단계: 0~0.2 → 선, 0.2~0.5 → 옅은 회색, 0.5~ → 종이색 */
const table = (l: string, s: string, p: string) => [l, l, s, s, s, p, p, p, p, p].join(" ");

/** 흑백 선화 필터: 밝기만 남긴 뒤 3단계로 나눔 → 외곽선은 남고 면은 하얘짐 */
function lineartFilter(id: string): string {
  return `<filter id="${id}" color-interpolation-filters="sRGB">
    <feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"/>
    <feComponentTransfer>
      <feFuncR type="discrete" tableValues="${table(LR, SR, PR)}"/>
      <feFuncG type="discrete" tableValues="${table(LG, SG, PG)}"/>
      <feFuncB type="discrete" tableValues="${table(LB, SB, PB)}"/>
    </feComponentTransfer>
  </filter>`;
}

/** SVG 마크업을 그대로 그리는 기본 블록 */
function Svg({
  viewBox,
  markup,
  fit = "meet",
  lineart = false,
  className,
  style,
}: {
  viewBox: string;
  markup: string;
  fit?: "meet" | "slice";
  lineart?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const id = useSvgId();
  const html = lineart
    ? `<defs>${lineartFilter(id)}</defs><g class="is-lineart" filter="url(#${id})" ${ROUND}>${markup}</g>`
    : `<g ${ROUND}>${markup}</g>`;
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio={`xMidYMid ${fit}`}
      className={className}
      style={style}
      aria-hidden
      dangerouslySetInnerHTML={{ __html: html }}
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
function characterMarkup(character: CharacterDefinition, equipped: Partial<Equipped>, face: Face): string {
  const wear = (slot: WearableSlot) => {
    const item = getItemSafe(equipped[slot] ?? null);
    if (!item || item.slot !== slot) return ""; // 삭제됐거나 잘못된 아이템은 그리지 않음
    const t = wearTransform(character, slot);
    const inner = assetMarkup(item.asset);
    return t ? `<g transform="${t}">${inner}</g>` : inner;
  };
  const { layers } = character;
  return [
    assetMarkup(layers.back),
    wear("outfit"),
    assetMarkup(layers.front),
    assetMarkup(layers[face] ?? layers.faceIdle),
    wear("face"),
    wear("hat"),
    wear("prop"),
  ].join("");
}

/**
 * 카툰 캐릭터. 평소엔 숨쉬듯 통통 튀고 꼬리를 흔들며 가끔 눈을 깜빡이고, happy 면 웃는 얼굴.
 * dance 값이 바뀔 때마다 한 번 춤을 춥니다(폴짝 + 좌우 뒤집기).
 */
export function CharacterArt({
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
  const { hat = null, face = null, outfit = null, prop = null } = equipped;
  const markup = useMemo(
    () => characterMarkup(character, { hat, face, outfit, prop }, happy ? "faceHappy" : "faceIdle"),
    [character, hat, face, outfit, prop, happy],
  );
  const alive = idle && !dim;

  return (
    <span role="img" aria-label={character.name} className={`relative block ${className}`}>
      <span key={dance} className={`block h-full w-full ${dance ? "anim-dance" : ""}`}>
        <span className={`block h-full w-full ${alive ? "anim-bob" : ""}`}>
          <Svg viewBox={CHARACTER_VIEWBOX} markup={markup} className={`h-full w-full ${dim ? "sticker-dim still" : "sticker"} ${alive ? "" : "still"}`} />
        </span>
      </span>
    </span>
  );
}

// ── 아이템 썸네일 ──────────────────────────────

export function ItemArt({ itemId, className = "", locked = false }: { itemId: string; className?: string; locked?: boolean }) {
  const item = getItemSafe(itemId);
  if (!item) return null;
  const isBg = item.slot === "background";
  return (
    <Svg
      viewBox={item.previewViewBox}
      markup={assetMarkup(item.asset)}
      fit={isBg ? "slice" : "meet"}
      className={`${isBg ? "" : "sticker-sm"} ${locked ? "still opacity-40 grayscale" : ""} ${className}`}
    />
  );
}

// ── 아무 에셋이나 스티커로 ──────────────────────

export function SpriteArt({ asset, className = "", sticker = true }: { asset: HybridAsset; className?: string; sticker?: boolean }) {
  return <Svg viewBox={asset.viewBox} markup={assetMarkup(asset)} className={`${sticker ? "sticker" : ""} ${className}`} />;
}

// ── 색을 되찾는 장면 (도서관 · 마을) ────────────────

/**
 * level = 색이 돌아온 그룹 수 (0 = 흑백 선화, groups.length = 완전한 컬러).
 * 단계가 오르면 새로 열린 그룹에 색이 가운데에서부터 '팡' 퍼지듯 채워지고 반짝이가 터집니다.
 * animateFrom 을 주면 처음 그릴 때 그 단계에서부터 색이 채워지는 연출을 보여줍니다 (축하 팝업용).
 */
export function SceneArt({
  sceneId,
  level,
  animateFrom,
  className = "",
  children,
}: {
  sceneId: string;
  level: number;
  animateFrom?: number;
  className?: string;
  children?: ReactNode;
}) {
  const scene = getSceneSafe(sceneId);
  const total = scene.groups.length;
  const lv = Math.max(0, Math.min(total, level));
  const prev = useRef(animateFrom ?? lv);
  const [pop, setPop] = useState<{ from: number; n: number } | null>(null);

  useEffect(() => {
    if (lv > prev.current) {
      const from = prev.current;
      setPop((p) => ({ from, n: (p?.n ?? 0) + 1 }));
    }
    prev.current = lv;
  }, [lv]);
  useEffect(() => {
    if (!pop) return;
    const t = setTimeout(() => setPop(null), 1700);
    return () => clearTimeout(t);
  }, [pop]);

  const markups = useMemo(() => scene.groups.map(assetMarkup), [scene]);

  return (
    <div className={`absolute inset-0 overflow-hidden bg-[#FBF6EF] ${className}`}>
      {markups.map((m, i) => {
        const colored = i < lv;
        const popping = colored && pop !== null && i >= pop.from;
        const layer = "absolute inset-0 h-full w-full";
        return (
          <div key={i} className="absolute inset-0">
            {(!colored || popping) && <Svg viewBox={scene.viewBox} markup={m} fit="slice" lineart className={`${layer} still`} />}
            {colored && (
              <Svg
                key={popping ? `pop-${pop?.n}` : "on"}
                viewBox={scene.viewBox}
                markup={m}
                fit="slice"
                className={`${layer} ${popping ? "anim-color-pop" : ""}`}
                style={popping ? { animationDelay: `${(i - (pop?.from ?? 0)) * 220}ms` } : undefined}
              />
            )}
          </div>
        );
      })}
      {lv === total && lv > 0 && <Twinkles />}
      {pop && <PopBurst key={pop.n} />}
      {pop && <div key={`sweep-${pop.n}`} className="anim-restore pointer-events-none absolute inset-0" />}
      {children}
    </div>
  );
}

const STAR_PATH = "M12 1 Q13.6 10.4 23 12 Q13.6 13.6 12 23 Q10.4 13.6 1 12 Q10.4 10.4 12 1 Z";

function Star({ color, className = "", style }: { color: string; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden>
      <path d={STAR_PATH} fill={color} stroke="#5C3A21" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/** 완전히 복원된 장면 위에서 반짝이는 별 */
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
        <Star
          key={i}
          color="#FFF3A8"
          className="anim-twinkle pointer-events-none absolute h-4 w-4"
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }}
        />
      ))}
    </>
  );
}

/** 색이 돌아올 때 가운데에서 터지는 반짝이 */
const BURST_COLORS = ["#FFE66D", "#FF8FB8", "#8FD6FF", "#B8F2D8", "#D7C4FF", "#FFB347"];
function PopBurst() {
  return (
    <div className="pointer-events-none absolute left-1/2 top-[58%] h-0 w-0">
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const d = 90 + (i % 3) * 30;
        return (
          <Star
            key={i}
            color={BURST_COLORS[i % BURST_COLORS.length]}
            className="anim-burst absolute -left-3 -top-3 h-6 w-6"
            style={{ ["--bx" as string]: `${Math.cos(a) * d}px`, ["--by" as string]: `${Math.sin(a) * d * 0.7}px`, animationDelay: `${(i % 4) * 40}ms` }}
          />
        );
      })}
    </div>
  );
}

// ── 2x2 비밀 퍼즐 ──────────────────────────────

/** 모은 조각 수만큼 사분면에 색이 돌아오는 퍼즐 판 (조각 순서: 왼위 → 오른위 → 왼아래 → 오른아래) */
export function PuzzleArt({ asset, pieces, className = "" }: { asset: HybridAsset; pieces: number; className?: string }) {
  const vb = parseViewBox(asset.viewBox);
  const markup = assetMarkup(asset);
  const hw = vb.width / 2;
  const hh = vb.height / 2;
  return (
    <div className={`grid grid-cols-2 gap-1 rounded-2xl bg-[#8B5A2B] p-1 shadow-md ${className}`}>
      {[0, 1, 2, 3].map((q) => {
        const on = q < pieces;
        const box = `${vb.x + (q % 2) * hw} ${vb.y + (q > 1 ? hh : 0)} ${hw} ${hh}`;
        const corner = ["rounded-tl-xl", "rounded-tr-xl", "rounded-bl-xl", "rounded-br-xl"][q];
        return (
          <div key={q} className={`relative aspect-square overflow-hidden ${corner} ${on ? "anim-pop" : ""}`}>
            <Svg viewBox={box} markup={markup} fit="slice" lineart={!on} className="absolute inset-0 h-full w-full" />
            {!on && <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-[#6B5444]/70">?</span>}
          </div>
        );
      })}
    </div>
  );
}
