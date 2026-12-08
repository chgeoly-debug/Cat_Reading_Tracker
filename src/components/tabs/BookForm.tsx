"use client";

import { useState, type FormEvent } from "react";
import { Send, Star } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { GENRES } from "@/lib/genres";
import type { Genre, Rating } from "@/lib/types";

const RATING_TEXT = ["", "음… 별로였어", "조금 재미있었어", "재미있었어!", "정말 재미있었어!", "최고의 책이야!!"];

export function BookForm({ onDone }: { onDone: () => void }) {
  const { addBook } = useAppState();
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState<Genre | null>(null);
  const [rating, setRating] = useState<Rating | 0>(0);
  const [done, setDone] = useState<string | null>(null);

  const canSubmit = title.trim().length > 0 && genre !== null && rating > 0;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit || !genre || !rating) return;
    addBook({ title, genre, rating });
    setDone(title.trim());
    setTitle("");
    setGenre(null);
    setRating(0);
  }

  if (done) {
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <div className="anim-pop text-5xl">📮</div>
        <p className="text-lg font-bold text-slate-700">
          『{done}』 기록 완료!
        </p>
        <p className="text-sm text-slate-500">
          부모님이 확인하면 ⏳ 가 ✅ 로 바뀌고
          <br />
          새 아이템을 받을 수도 있어요!
        </p>
        <div className="mt-2 flex gap-2">
          <button onClick={() => setDone(null)} className="rounded-full bg-orange-500 px-4 py-2 font-bold text-white shadow active:scale-95">
            한 권 더 기록하기
          </button>
          <button onClick={onDone} className="rounded-full bg-slate-100 px-4 py-2 font-bold text-slate-600 active:scale-95">
            내 책장 보기
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <label className="flex flex-col gap-2">
        <span className="font-bold text-slate-700">📕 어떤 책을 읽었나요?</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={40}
          placeholder="책 제목을 적어 주세요"
          className="rounded-2xl border-2 border-orange-200 bg-white px-4 py-3 text-base outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
        />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-bold text-slate-700">🗂️ 어떤 분야의 책인가요?</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {GENRES.map((g) => {
            const on = genre === g.id;
            return (
              <button
                type="button"
                key={g.id}
                onClick={() => setGenre(g.id)}
                aria-pressed={on}
                className={`flex flex-col items-center gap-0.5 rounded-2xl border-2 px-1 py-2 text-xs font-bold transition active:scale-95 ${
                  on ? `${g.chip} border-current shadow-md` : "border-slate-100 bg-white text-slate-500 hover:border-slate-200"
                }`}
              >
                <span className="text-2xl">{g.emoji}</span>
                {g.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-bold text-slate-700">⭐ 얼마나 재미있었나요?</legend>
        <div className="flex items-center gap-1">
          {([1, 2, 3, 4, 5] as Rating[]).map((n) => (
            <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n}점`} className="p-0.5 transition active:scale-90">
              <Star size={34} className={n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-200"} strokeWidth={1.5} />
            </button>
          ))}
          <span className="ml-2 text-sm font-bold text-amber-600">{RATING_TEXT[rating]}</span>
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={!canSubmit}
        className="flex items-center justify-center gap-2 rounded-2xl bg-orange-500 py-3.5 text-lg font-bold text-white shadow-lg shadow-orange-200 transition active:scale-[.98] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
      >
        <Send size={18} /> 부모님께 확인 요청하기
      </button>
    </form>
  );
}
