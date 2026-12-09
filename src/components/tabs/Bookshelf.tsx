"use client";

import { RotateCcw, Star, Trash2 } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { GENRES, GENRE_META } from "@/lib/genres";
import type { BookRecord } from "@/lib/types";

export function StatusBadge({ status }: { status: BookRecord["status"] }) {
  if (status === "APPROVED")
    return <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">✅ 읽기 완료</span>;
  if (status === "PENDING")
    return <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">⏳ 부모님 확인 중</span>;
  return <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-600">📖 다시 읽어 보기</span>;
}

export function Stars({ n, size = 13 }: { n: number; size?: number }) {
  return (
    <span className="flex">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= n ? "fill-amber-400 text-amber-400" : "text-slate-200"} />
      ))}
    </span>
  );
}

export function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

export function Bookshelf({ onWrite }: { onWrite: () => void }) {
  const { books: allBooks, stats, resubmitBook, deleteBook } = useAppState();
  const order = { REJECTED: 0, PENDING: 1, APPROVED: 2 } as const;
  const books = [...allBooks].sort((a, b) => order[a.status] - order[b.status] || b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="flex flex-col gap-4">
      {/* 분야별 통계 */}
      <div className="rounded-2xl bg-white p-3 shadow-sm">
        <p className="mb-2 text-sm font-bold text-slate-600">
          다 읽은 책 <span className="text-lg text-orange-500">{stats.total}</span>권
        </p>
        <div className="grid grid-cols-5 gap-1.5">
          {GENRES.map((g) => (
            <div key={g.id} className={`flex flex-col items-center rounded-xl border py-1.5 ${g.chip}`}>
              <span className="text-lg">{g.emoji}</span>
              <span className="text-[11px] font-bold">{g.short}</span>
              <span className="text-sm font-bold">{stats.byGenre[g.id]}</span>
            </div>
          ))}
        </div>
      </div>

      {books.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-slate-400">
          <span className="text-4xl">📚</span>
          <p className="font-bold">아직 책장이 비어 있어요</p>
          <button onClick={onWrite} className="rounded-full bg-orange-500 px-4 py-2 text-sm font-bold text-white">
            첫 책 기록하기
          </button>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {books.map((b) => {
            const g = GENRE_META[b.genre];
            return (
              <li key={b.id} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3">
                <div className={`flex h-12 w-10 shrink-0 items-center justify-center rounded-lg border text-xl ${g.chip}`}>{g.emoji}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate font-bold text-slate-700">{b.title}</p>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                    <span>{g.label}</span>
                    <Stars n={b.rating} />
                    <span>{formatDate(b.createdAt)}</span>
                  </div>
                  {b.status === "REJECTED" && (
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => resubmitBook(b.id)}
                        className="flex items-center gap-1 rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white active:scale-95"
                      >
                        <RotateCcw size={12} /> 다 읽었어요! 다시 확인 요청
                      </button>
                    </div>
                  )}
                </div>
                {b.status !== "APPROVED" && (
                  <button
                    onClick={() => confirm(`『${b.title}』 기록을 지울까요?`) && deleteBook(b.id)}
                    aria-label="기록 삭제"
                    className="shrink-0 rounded-full p-1.5 text-slate-300 hover:bg-slate-50 hover:text-rose-400"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
