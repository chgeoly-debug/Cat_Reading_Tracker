"use client";

import { useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { useAppState, type BookInterview } from "@/store/AppStateProvider";
import { DEEP_THOUGHT_BONUS } from "@/data/catalog";
import { LibrarianInterview } from "@/components/interview/LibrarianInterview";
import { GENRES } from "@/lib/genres";
import type { Genre, Rating } from "@/lib/types";

const RATING_TEXT = ["", "음… 별로였어", "조금 재미있었어", "재미있었어!", "정말 재미있었어!", "최고의 책이야!!"];

/** 📖 기록: 책 제목 · 5개 분야 · 별점 → [다 읽었어요!] 또는 [🎙️ 사서와 이야기하며 독후감 쓰기] */
export function BookForm({ onDone }: { onDone: () => void }) {
  const { addBook, profile } = useAppState();
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState<Genre | null>(null);
  const [rating, setRating] = useState<Rating | 0>(0);
  const [done, setDone] = useState<{ title: string; auto: boolean; rewarded: boolean; deep: boolean } | null>(null);
  const [interviewing, setInterviewing] = useState(false);

  const canSubmit = title.trim().length > 0 && genre !== null && rating > 0;
  const isParent = profile.profileType === "parent";

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit || !genre || !rating) return;
    save();
  }

  function save(interview?: BookInterview) {
    if (!canSubmit || !genre || !rating) return;
    const r = addBook({ title, genre, rating, interview });
    setDone({ title: title.trim(), auto: r.autoApproved, rewarded: r.rewarded, deep: !!interview });
    setInterviewing(false);
    setTitle("");
    setGenre(null);
    setRating(0);
  }

  if (interviewing && genre && rating) {
    return <LibrarianInterview book={{ title: title.trim(), genre, rating }} onCancel={() => setInterviewing(false)} onSubmit={save} />;
  }

  if (done) {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <div className="anim-pop text-5xl">{done.auto ? "✅" : "📮"}</div>
        <p className="text-lg font-bold">『{done.title}』 기록 완료!</p>
        {done.deep && (
          <p className="ui-chip anim-pop bg-[#FEFCBF] px-3 py-1 text-sm font-bold" style={{ ["--ring" as string]: "#F6AD55" }}>
            🧠 깊은 생각 완주! 독후감도 함께 냈어요 (+🍬{DEEP_THOUGHT_BONUS})
          </p>
        )}
        <p className="text-sm leading-relaxed text-ink/70">
          {done.auto ? (
            done.rewarded ? (
              <>부모 플레이어 책은 바로 승인돼요. 오늘의 보상을 받았어요! 🍬</>
            ) : (
              <>
                기록은 저장됐어요. 부모 플레이어 보상은 하루 1권이라
                <br />
                내일 또 읽으면 보상을 받을 수 있어요!
              </>
            )
          ) : (
            <>
              부모님이 확인하면 ⏳ 가 ✅ 로 바뀌고
              <br />
              도서관에 색이 돌아와요!
            </>
          )}
        </p>
        <div className="mt-2 flex gap-3">
          <button onClick={() => setDone(null)} className="ui-btn bg-[#FFB347] px-4 py-2 text-sm font-bold">
            한 권 더 기록하기
          </button>
          <button onClick={onDone} className="ui-btn bg-white px-4 py-2 text-sm font-bold">
            📜 책장 보기
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5 px-1">
      <label className="flex flex-col gap-2">
        <span className="font-bold">📕 어떤 책을 읽었나요?</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={40}
          placeholder="책 제목을 적어 주세요"
          className="ui-card bg-white px-3 py-3 text-base outline-none focus:bg-[#FFF3A8]/40"
        />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-bold">🗂️ 어떤 분야의 책인가요?</legend>
        <div className="grid grid-cols-5 gap-2.5">
          {GENRES.map((g) => {
            const on = genre === g.id;
            return (
              <button
                type="button"
                key={g.id}
                onClick={() => setGenre(g.id)}
                aria-pressed={on}
                className={`ui-btn flex flex-col items-center gap-0.5 px-0.5 py-2 text-[11px] font-bold ${on ? "bg-[#FFF3A8]" : "bg-white text-ink/70"}`}
              >
                <span className="text-2xl">{g.emoji}</span>
                {g.short}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-bold">⭐ 얼마나 재미있었나요?</legend>
        <div className="flex items-center gap-1">
          {([1, 2, 3, 4, 5] as Rating[]).map((n) => (
            <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n}점`} className="p-0.5 active:translate-y-0.5">
              <Star size={32} className={n <= rating ? "fill-[#FFD43B] text-ink" : "text-ink/25"} strokeWidth={2} />
            </button>
          ))}
          <span className="ml-2 text-sm font-bold text-[#E8661C]">{RATING_TEXT[rating]}</span>
        </div>
      </fieldset>

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => setInterviewing(true)}
          disabled={!canSubmit}
          className="ui-btn flex flex-col items-center bg-[#F6AD55] py-3 text-lg font-bold text-white"
        >
          🎙️ 사서와 이야기하며 독후감 쓰기
          <span className="text-[11px] font-normal opacity-90">질문 3개에 답하면 독후감 완성 · 🧠 깊은 생각 보너스 +🍬{DEEP_THOUGHT_BONUS}</span>
        </button>
        <button type="submit" disabled={!canSubmit} className="ui-btn bg-[#FFB347] py-3 text-base font-bold">
          📚 다 읽었어요! (독후감 없이 기록)
        </button>
      </div>
      {isParent && <p className="-mt-2 text-center text-[11px] text-ink/70">부모 플레이어 책은 바로 승인돼요 (보상은 하루 1권)</p>}
    </form>
  );
}
