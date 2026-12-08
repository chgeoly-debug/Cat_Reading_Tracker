import type { Genre } from "./types";

export interface GenreMeta {
  id: Genre;
  label: string;
  short: string;
  emoji: string;
  /** 칩/뱃지용 Tailwind 클래스 */
  chip: string;
}

export const GENRES: GenreMeta[] = [
  { id: "SCIENCE", label: "과학/자연", short: "과학", emoji: "🔬", chip: "bg-sky-100 text-sky-700 border-sky-200" },
  { id: "LITERATURE", label: "문학/동화", short: "문학", emoji: "📖", chip: "bg-pink-100 text-pink-700 border-pink-200" },
  { id: "HISTORY", label: "역사/사회", short: "역사", emoji: "🏯", chip: "bg-amber-100 text-amber-800 border-amber-200" },
  { id: "ART", label: "예술/만화", short: "예술", emoji: "🎨", chip: "bg-violet-100 text-violet-700 border-violet-200" },
  { id: "ETC", label: "기타", short: "기타", emoji: "🎈", chip: "bg-emerald-100 text-emerald-700 border-emerald-200" },
];

export const GENRE_META: Record<Genre, GenreMeta> = Object.fromEntries(GENRES.map((g) => [g.id, g])) as Record<Genre, GenreMeta>;
