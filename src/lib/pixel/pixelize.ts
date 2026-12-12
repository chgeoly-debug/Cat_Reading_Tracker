// ─────────────────────────────────────────────
// 도트(픽셀) 렌더러
//  어떤 SVG/이미지 에셋이든 같은 16비트 레트로 도트 스타일로 바꿔 줍니다.
//   1) 격자 크기의 4배로 래스터화 (브라우저 canvas)
//   2) 칸마다 PIXEL_PALETTE 에서 가장 많이 나온 색 하나로 (어두운 외곽선 색 우선 → 선이 끊기지 않음)
//   3) 반투명 영역(빛·오라)은 체커보드 디더링
//   4) 캐릭터·아이템은 실루엣 둘레에 1px 도트 외곽선
//   5) 색을 잃은 장면용 흑백 도트 선화도 만들 수 있음
//  결과는 작은 PNG(data URL)이고, 화면에서는 image-rendering: pixelated 로 크게 확대됩니다.
// ─────────────────────────────────────────────

import { LINEART, PIXEL_PALETTE } from "../../data/catalog/tokens";

type RGB = [number, number, number];

const hexToRgb = (hex: string): RGB => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const PAL: RGB[] = PIXEL_PALETTE.map(hexToRgb);
const luma = ([r, g, b]: RGB) => (0.299 * r + 0.587 * g + 0.114 * b) / 255;
const DARK = PAL.map((c) => luma(c) < 0.24);
const OUTLINE = 0;
const idxOf = (hex: string) => {
  const i = PIXEL_PALETTE.indexOf(hex as (typeof PIXEL_PALETTE)[number]);
  if (i < 0) throw new Error(`palette missing ${hex}`);
  return i;
};
const LINE_IDX = idxOf(LINEART.line);
const SHADE_IDX = idxOf(LINEART.shade);
const PAPER_IDX = idxOf(LINEART.paper);

const quantCache = new Map<number, number>();
/** 가장 가까운 팔레트 색 (redmean 거리) */
function quant(r: number, g: number, b: number): number {
  const key = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
  const hit = quantCache.get(key);
  if (hit !== undefined) return hit;
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < PAL.length; i++) {
    const [pr, pg, pb] = PAL[i];
    const rm = (r + pr) / 2;
    const dr = r - pr;
    const dg = g - pg;
    const db = b - pb;
    const d = (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  quantCache.set(key, best);
  return best;
}

/** 도트 격자: 칸마다 팔레트 번호 (-1 = 투명) */
export interface PixelGrid {
  w: number;
  h: number;
  idx: Int16Array;
}

export interface RasterSource {
  /** <svg> 안쪽 마크업 */
  markup: string;
  viewBox: string;
  /** 격자 크기 (도트 수) */
  w: number;
  h: number;
  fit?: "meet" | "slice";
}

const SS = 4; // 슈퍼샘플링 배수

async function rasterize({ markup, viewBox, w, h, fit = "meet" }: RasterSource): Promise<ImageData> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${viewBox}" width="${w * SS}" height="${h * SS}" preserveAspectRatio="xMidYMid ${fit}">${markup}</svg>`;
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = w * SS;
  canvas.height = h * SS;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("canvas unavailable");
  ctx.drawImage(img, 0, 0, w * SS, h * SS);
  return ctx.getImageData(0, 0, w * SS, h * SS); // 오염된 캔버스면 throw → 호출 쪽에서 벡터로 대체
}

/** 래스터 → 도트 격자 (+ 칸별 덮임 정도) */
function downsample(data: ImageData, w: number, h: number): { grid: PixelGrid; coverage: Float32Array } {
  const px = data.data;
  const stride = w * SS * 4;
  const idx = new Int16Array(w * h).fill(-1);
  const coverage = new Float32Array(w * h);
  const counts = new Uint16Array(PAL.length);
  const n = SS * SS;
  for (let cy = 0; cy < h; cy++) {
    for (let cx = 0; cx < w; cx++) {
      counts.fill(0);
      let alpha = 0;
      for (let sy = 0; sy < SS; sy++) {
        let o = (cy * SS + sy) * stride + cx * SS * 4;
        for (let sx = 0; sx < SS; sx++, o += 4) {
          const a = px[o + 3];
          alpha += a;
          if (a >= 40) counts[quant(px[o], px[o + 1], px[o + 2])]++;
        }
      }
      const cov = alpha / 255 / n;
      const cell = cy * w + cx;
      coverage[cell] = cov;
      // 반만 넘게 덮이면 칠하고, 반투명(빛)은 체커보드 디더링
      if (cov < 0.2 || (cov < 0.5 && (cx + cy) % 2 === 1)) continue;
      let best = -1;
      let dark = -1;
      for (let i = 0; i < counts.length; i++) {
        if (!counts[i]) continue;
        if (best < 0 || counts[i] > counts[best]) best = i;
        if (DARK[i] && (dark < 0 || counts[i] > counts[dark])) dark = i;
      }
      // 외곽선처럼 얇은 어두운 선이 칸의 1/4 이상이면 선을 살림
      idx[cell] = dark >= 0 && counts[dark] * 3 >= counts[best] ? dark : best;
    }
  }
  return { grid: { w, h, idx }, coverage };
}

/** 실루엣 둘레에 1px 도트 외곽선 (반 이상 덮인 칸 둘레만 → 디더링된 빛·오라 점에는 두르지 않음) */
function addOutline(g: PixelGrid, coverage: Float32Array): PixelGrid {
  const out = new Int16Array(g.idx);
  const solid = (j: number) => g.idx[j] >= 0 && coverage[j] >= 0.5;
  for (let y = 0; y < g.h; y++) {
    for (let x = 0; x < g.w; x++) {
      const i = y * g.w + x;
      if (g.idx[i] >= 0) continue;
      const near = (x > 0 && solid(i - 1)) || (x < g.w - 1 && solid(i + 1)) || (y > 0 && solid(i - g.w)) || (y < g.h - 1 && solid(i + g.w));
      if (near) out[i] = OUTLINE;
    }
  }
  return { ...g, idx: out };
}

const colorDist = (a: number, b: number) => {
  const [r1, g1, b1] = PAL[a];
  const [r2, g2, b2] = PAL[b];
  return Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2);
};

/** 흑백 도트 선화: 색 경계와 어두운 선은 선 색, 나머지는 종이색(어두운 면은 옅은 회색) */
export function toLineArt(g: PixelGrid, owner?: Int8Array): PixelGrid {
  const out = new Int16Array(g.idx.length).fill(-1);
  for (let y = 0; y < g.h; y++) {
    for (let x = 0; x < g.w; x++) {
      const i = y * g.w + x;
      const c = g.idx[i];
      if (c < 0) continue;
      const edge = (j: number) => {
        const d = g.idx[j];
        if (d < 0) return true;
        if (owner && owner[j] !== owner[i]) return true;
        return d !== c && colorDist(c, d) > 90;
      };
      const isEdge = (x < g.w - 1 && edge(i + 1)) || (y < g.h - 1 && edge(i + g.w));
      out[i] = DARK[c] || isEdge ? LINE_IDX : luma(PAL[c]) < 0.42 ? SHADE_IDX : PAPER_IDX;
    }
  }
  return { ...g, idx: out };
}

export function gridToDataUrl(g: PixelGrid): string {
  const canvas = document.createElement("canvas");
  canvas.width = g.w;
  canvas.height = g.h;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(g.w, g.h);
  for (let i = 0; i < g.idx.length; i++) {
    const c = g.idx[i];
    if (c < 0) continue;
    const [r, gg, b] = PAL[c];
    img.data[i * 4] = r;
    img.data[i * 4 + 1] = gg;
    img.data[i * 4 + 2] = b;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

// ── 공개 API ────────────────────────────────

export async function pixelGrid(src: RasterSource, opts: { outline?: boolean } = {}): Promise<PixelGrid> {
  const { grid, coverage } = downsample(await rasterize(src), src.w, src.h);
  return opts.outline ? addOutline(grid, coverage) : grid;
}

/** 스프라이트·아이템: 컬러 도트 이미지 한 장 */
export async function pixelizeSprite(src: RasterSource, opts: { outline?: boolean; lineArt?: boolean } = {}): Promise<string[]> {
  const g = await pixelGrid(src, { outline: opts.outline });
  return opts.lineArt ? [gridToDataUrl(g), gridToDataUrl(toLineArt(g))] : [gridToDataUrl(g)];
}

/**
 * 색 그룹으로 나뉜 장면: 단계 0(전부 흑백 선화) ~ 단계 n(전부 컬러) 이미지 n+1 장.
 * 단계 L 에서는 맨 위에 보이는 그룹 번호가 L 보다 작은 칸만 컬러(그룹 0..L-1 만 그린 색),
 * 나머지는 완성 그림의 흑백 도트 선화.
 */
export async function pixelizeScene(groups: string[], viewBox: string, w: number, h: number): Promise<string[]> {
  const base = { viewBox, w, h, fit: "slice" as const };
  const layers = await Promise.all(groups.map((markup) => rasterize({ ...base, markup }).then((d) => downsample(d, w, h))));
  const cumulative = await Promise.all(groups.map((_, i) => rasterize({ ...base, markup: groups.slice(0, i + 1).join("") }).then((d) => downsample(d, w, h).grid)));

  // 칸의 주인 = 그 칸을 거의 덮는(≥ 0.75) 맨 위 그룹. 반투명한 빛·후광은 주인이 되지 못함
  const owner = new Int8Array(w * h).fill(-1);
  layers.forEach((l, gi) => {
    for (let i = 0; i < owner.length; i++) if (l.coverage[i] >= 0.75) owner[i] = gi;
  });
  // 선화의 바탕: 각 칸을 '주인 그룹까지만 그린 색'으로 → 아직 켜지지 않은 빛의 둥근 테두리가 선화에 남지 않음
  const lineBase = new Int16Array(w * h).fill(-1);
  for (let i = 0; i < lineBase.length; i++) if (owner[i] >= 0) lineBase[i] = cumulative[owner[i]].idx[i];
  const line = toLineArt({ w, h, idx: lineBase }, owner);

  const urls = [gridToDataUrl(line)];
  for (let level = 1; level <= groups.length; level++) {
    const color = cumulative[level - 1];
    const idx = new Int16Array(line.idx);
    for (let i = 0; i < idx.length; i++) if (owner[i] >= 0 && owner[i] < level && color.idx[i] >= 0) idx[i] = color.idx[i];
    urls.push(gridToDataUrl({ w, h, idx }));
  }
  return urls;
}

// ── 이미지 에셋 → SVG 안에 넣을 수 있는 data URL ─────────
// (SVG 를 이미지로 그릴 때 바깥 파일은 불러오지 않으므로 미리 data URL 로 바꿔 넣음)

const inlined = new Map<string, Promise<string | null>>();
export function inlineImage(url: string): Promise<string | null> {
  let p = inlined.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then(
        (blob) =>
          new Promise<string>((resolve, reject) => {
            const fr = new FileReader();
            fr.onload = () => resolve(String(fr.result));
            fr.onerror = () => reject(fr.error);
            fr.readAsDataURL(blob);
          }),
      )
      .catch(() => null);
    inlined.set(url, p);
  }
  return p;
}

// ── 결과 캐시 ───────────────────────────────

const cache = new Map<string, Promise<string[]>>();
const done = new Map<string, string[]>();

/** 같은 key 는 한 번만 만들고 재사용 */
export function cachedPixelArt(key: string, make: () => Promise<string[]>): Promise<string[]> {
  let p = cache.get(key);
  if (!p) {
    p = make().then((urls) => {
      done.set(key, urls);
      return urls;
    });
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return p;
}

export const peekPixelArt = (key: string) => done.get(key) ?? null;

/** 짧은 문자열 해시 (캐시 키용) */
export function hashString(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36) + s.length.toString(36);
}
