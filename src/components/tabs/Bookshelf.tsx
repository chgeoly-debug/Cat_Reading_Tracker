"use client";

import { RotateCcw, Star, Trash2 } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { TIMELINE, getCharacterSafe, getRegionSafe, isKnownCharacter, isKnownRegion } from "@/data/catalog";
import { GENRES, GENRE_META } from "@/lib/genres";
import type { BookRecord } from "@/lib/types";
import { DEEP_THOUGHT_BONUS } from "@/data/catalog";
import { EssayToggle } from "@/components/interview/EssayView";

/** 🧠 깊은 생각 완주 배지 (AI 사서 인터뷰 4단계를 마치고 독후감을 낸 책) */
export function DeepThoughtBadge({ className = "" }: { className?: string }) {
  return (
    <span className={`ui-chip shrink-0 bg-[#FEFCBF] px-1.5 text-[10px] font-bold ${className}`} style={{ ["--ring" as string]: "#F6AD55" }}>
      🧠 깊은 생각 완주 +🍬{DEEP_THOUGHT_BONUS}
    </span>
  );
}

export function StatusBadge({ book }: { book: Pick<BookRecord, "status" | "praised" | "autoApproved"> }) {
  if (book.status === "APPROVED")
    return (
      <span className="ui-chip shrink-0 bg-[#B8F2D8] px-1.5 text-[10px] font-bold">
        ✅ {book.autoApproved ? "자동 승인" : "읽기 완료"}
        {book.praised ? " 🌟" : ""}
      </span>
    );
  if (book.status === "PENDING") return <span className="ui-chip shrink-0 bg-[#FFF3A8] px-1.5 text-[10px] font-bold">⏳ 확인 중</span>;
  return <span className="ui-chip shrink-0 bg-[#FFB3C8] px-1.5 text-[10px] font-bold">📖 다시 읽기</span>;
}

export function Stars({ n, size = 12 }: { n: number; size?: number }) {
  return (
    <span className="flex">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= n ? "fill-[#FFD43B] text-ink" : "text-ink/20"} />
      ))}
    </span>
  );
}

export function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

/** 📜 책장: 성장 타임라인(⏳/✅) + 내 책 목록 */
export function Bookshelf({ onWrite }: { onWrite: () => void }) {
  const { books: allBooks, stats, progress, resubmitBook, deleteBook } = useAppState();
  const order = { REJECTED: 0, PENDING: 1, APPROVED: 2 } as const;
  const books = [...allBooks].sort((a, b) => order[a.status] - order[b.status] || b.createdAt.localeCompare(a.createdAt));
  const rewarded = new Set(progress.rewarded.map((b) => b.id));
  const nextIdx = TIMELINE.findIndex((m) => stats.total < m.count);

  return (
    <div className="flex flex-col gap-5">
      {/* 성장 타임라인 */}
      <section className="ui-card bg-white p-3">
        <p className="mb-2 text-sm font-bold">
          ⏳ 성장 타임라인 · 보상받은 책 <span className="text-lg text-[#E8661C]">{stats.total}</span>권
        </p>
        <ol className="relative flex flex-col gap-2 border-l-4 border-dotted border-ink/30 pl-4">
          {TIMELINE.map((m, i) => {
            const done = stats.total >= m.count;
            const next = i === nextIdx;
            return (
              <li key={m.count} className={`relative ${done ? "" : next ? "" : "opacity-55"}`}>
                <span className={`ui-chip absolute -left-[27px] top-0.5 flex h-5 w-5 items-center justify-center text-[11px] ${done ? "bg-[#B8F2D8]" : next ? "bg-[#FFF3A8]" : "bg-[#FFF1E2]"}`}>
                  {done ? "✅" : "⏳"}
                </span>
                <p className="text-[13px] font-bold">
                  {m.count}권 · {m.emoji} {m.title}
                  {next && <span className="ml-1 text-[11px] text-[#E8661C]">(앞으로 {m.count - stats.total}권!)</span>}
                </p>
                <p className="text-[11px] text-ink/70">{m.detail}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 분야별 */}
      <div className="grid grid-cols-5 gap-2.5 px-1">
        {GENRES.map((g) => (
          <div key={g.id} className="ui-chip flex flex-col items-center bg-white py-1.5">
            <span className="text-lg">{g.emoji}</span>
            <span className="text-[10px]">{g.short}</span>
            <span className="text-sm font-bold">{stats.byGenre[g.id]}</span>
          </div>
        ))}
      </div>

      {books.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 text-ink/65">
          <span className="text-4xl">📚</span>
          <p className="font-bold">아직 책장이 비어 있어요</p>
          <button onClick={onWrite} className="ui-btn bg-[#FFB347] px-4 py-2 text-sm font-bold text-ink">
            첫 책 기록하기
          </button>
        </div>
      ) : (
        <ul className="flex flex-col gap-3 px-1">
          {books.map((b) => {
            const g = GENRE_META[b.genre];
            const noReward = b.status === "APPROVED" && !rewarded.has(b.id);
            return (
              <li key={b.id} className="ui-card flex flex-wrap items-center gap-3 bg-white p-2.5">
                <div className="ui-chip flex h-11 w-9 shrink-0 items-center justify-center bg-[#FFF1E2] text-xl">{g.emoji}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-bold">{b.title}</p>
                    <StatusBadge book={b} />
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-ink/65">
                    <span>{g.short}</span>
                    <Stars n={b.rating} />
                    <span>{formatDate(b.createdAt)}</span>
                    {noReward && <span>· 오늘 보상 완료</span>}
                  </div>
                  {(isKnownRegion(b.regionId) || isKnownCharacter(b.buddyId)) && (
                    <div className="mt-0.5 truncate text-[10px] text-ink/60">
                      {isKnownRegion(b.regionId) && `${getRegionSafe(b.regionId).emoji} ${getRegionSafe(b.regionId).name}`}
                      {isKnownCharacter(b.buddyId) && ` · 🤝 ${getCharacterSafe(b.buddyId).name}`}
                    </div>
                  )}
                  {b.status === "REJECTED" && (
                    <button onClick={() => resubmitBook(b.id)} className="ui-btn mt-2 flex items-center gap-1 bg-[#FFB347] px-2.5 py-1 text-[11px] font-bold">
                      <RotateCcw size={12} /> 다 읽었어요! 다시 확인 요청
                    </button>
                  )}
                </div>
                {b.status !== "APPROVED" && (
                  <button onClick={() => confirm(`『${b.title}』 기록을 지울까요?`) && deleteBook(b.id)} aria-label="기록 삭제" className="shrink-0 p-1.5 text-ink/30 hover:text-[#E0384A]">
                    <Trash2 size={16} />
                  </button>
                )}
                {b.structuredEssay && (
                  <div className="w-full">
                    {b.isDeepThoughtCompleted && <DeepThoughtBadge />}
                    <EssayToggle essay={b.structuredEssay} label="📝 내 독후감" />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
