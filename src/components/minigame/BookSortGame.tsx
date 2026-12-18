"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { CharacterArt } from "@/components/art/Art";
import { getCharacterSafe } from "@/data/catalog";
import { GENRE_META } from "@/lib/genres";
import { DAILY_PLAYS, SORT_GENRES, buildBookPool, nextBook, readPlays, saveScore, startPlay, type SortBook } from "@/lib/minigame";

const GAME_ID = "book-sort";
const LIVES = 3;
/** 책이 바닥까지 떨어지는 시간(초): 처음엔 느리게, 잘할수록 빨라짐 */
const fallSeconds = (score: number) => Math.max(1.9, 5.2 - score * 0.12);

const SHELF: Record<SortBook["genre"], { bg: string; ring: string; book: string }> = {
  SCIENCE: { bg: "#E3F4FF", ring: "#63B3ED", book: "#90CDF4" },
  LITERATURE: { bg: "#FFEAF2", ring: "#F687B3", book: "#FBB6CE" },
  HISTORY: { bg: "#FFF3DC", ring: "#ED8936", book: "#F6C177" },
  ART: { bg: "#F3EBFF", ring: "#9F7AEA", book: "#D6BCFA" },
};

const CHEER_OK = ["딩동댕! 냥!", "척척박사다냥!", "최고야!", "쏙 들어갔어!", "정리 대장!"];

type Phase = "ready" | "playing" | "over";
type Flash = { kind: "ok" | "miss" | "wrong"; text: string; at: number; genre?: SortBook["genre"] } | null;

/**
 * 📚 모모의 책 정리 퍼즐
 *  위에서 책이 한 권씩 떨어짐 → 아래 분야 책장(과학·문학·역사·예술)을 눌러 정리
 *  틀리거나 바닥에 떨어지면 하트 -1, 하트 3개가 다 없어지면 끝
 */
export function BookSortGame({ onClose }: { onClose: () => void }) {
  const { profile, books } = useAppState();
  const momo = getCharacterSafe("momo");
  const pool = useRef<SortBook[]>(buildBookPool(books));
  const [phase, setPhase] = useState<Phase>("ready");
  const [info, setInfo] = useState(() => ({ playsLeft: DAILY_PLAYS, best: 0 }));
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [combo, setCombo] = useState(0);
  const [book, setBook] = useState<SortBook | null>(null);
  const [y, setY] = useState(0);
  const [flash, setFlash] = useState<Flash>(null);
  const [newBest, setNewBest] = useState(false);
  /** startedAt: 지금 책이 떨어지기 시작한 시각 (performance.now 기준) */
  const g = useRef({ y: 0, startedAt: 0, score: 0, lives: LIVES, combo: 0, book: null as SortBook | null, busy: false });

  useEffect(() => {
    setInfo(readPlays(profile.childProfileId, GAME_ID));
  }, [profile.childProfileId]);

  // 떨어지기
  useEffect(() => {
    if (phase !== "playing") return;
    let raf = 0;
    let hiddenAt = 0;
    const tick = () => {
      // 떨어진 시간으로 위치를 정함 → 화면이 버벅여도(프레임이 적어도) 같은 속도
      const s = g.current;
      if (!s.busy && s.book && !document.hidden) {
        s.y = (performance.now() - s.startedAt) / (fallSeconds(s.score) * 1000);
        if (s.y >= 1) {
          s.y = 1;
          miss("앗, 바닥에 떨어졌어!", s.book.genre, "miss");
        }
        setY(s.y);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // 다른 앱·탭에 다녀오면 그동안은 멈춘 것으로
    const onVisible = () => {
      if (document.hidden) hiddenAt = performance.now();
      else if (hiddenAt) {
        g.current.startedAt += performance.now() - hiddenAt;
        hiddenAt = 0;
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisible);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function deal() {
    const s = g.current;
    s.book = nextBook(pool.current, s.book);
    s.y = 0;
    s.startedAt = performance.now();
    s.busy = false;
    setBook(s.book);
    setY(0);
  }

  function start() {
    if (!startPlay(profile.childProfileId, GAME_ID)) {
      setInfo(readPlays(profile.childProfileId, GAME_ID));
      return;
    }
    pool.current = buildBookPool(books);
    g.current = { y: 0, startedAt: 0, score: 0, lives: LIVES, combo: 0, book: null, busy: false };
    setScore(0);
    setLives(LIVES);
    setCombo(0);
    setFlash(null);
    setNewBest(false);
    setInfo(readPlays(profile.childProfileId, GAME_ID));
    setPhase("playing");
    deal();
  }

  function finish() {
    const s = g.current;
    s.book = null;
    setBook(null);
    setFlash(null);
    setNewBest(saveScore(profile.childProfileId, GAME_ID, s.score));
    setInfo(readPlays(profile.childProfileId, GAME_ID));
    setPhase("over");
  }

  function miss(text: string, genre: SortBook["genre"], kind: "miss" | "wrong") {
    const s = g.current;
    s.busy = true;
    s.combo = 0;
    s.lives -= 1;
    setCombo(0);
    setLives(s.lives);
    setFlash({ kind, text, at: Date.now(), genre });
    setTimeout(() => (s.lives <= 0 ? finish() : deal()), 750);
  }

  function shelve(genre: SortBook["genre"]) {
    const s = g.current;
    if (phase !== "playing" || s.busy || !s.book) return;
    if (genre !== s.book.genre) {
      const right = GENRE_META[s.book.genre];
      miss(`앗, 그건 ${right.emoji} ${right.short} 책이야!`, s.book.genre, "wrong");
      return;
    }
    s.busy = true;
    s.score += 1;
    s.combo += 1;
    setScore(s.score);
    setCombo(s.combo);
    const text = s.combo >= 3 && s.combo % 5 === 0 ? `${s.combo}연속! 대단해냥!` : CHEER_OK[s.score % CHEER_OK.length];
    setFlash({ kind: "ok", text, at: Date.now(), genre });
    setTimeout(deal, 260);
  }

  function quit() {
    if (phase === "playing") saveScore(profile.childProfileId, GAME_ID, g.current.score);
    onClose();
  }

  // 키보드로도: 1~4
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") quit();
      const i = Number(e.key) - 1;
      if (i >= 0 && i < SORT_GENRES.length) shelve(SORT_GENRES[i]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const happy = !!flash && flash.kind === "ok";
  const meta = book ? GENRE_META[book.genre] : null;

  // 탭 화면 안에서 열려도 머리 막대(별사탕·부모 모드)보다 위에 보이도록 body 에 붙임
  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-center bg-slate-900/60" role="dialog" aria-modal="true" aria-label="모모의 책 정리 퍼즐">
      <div className="relative flex h-full w-full max-w-md flex-col bg-paper">
        {/* 머리 */}
        <div className="flex items-center gap-2 border-b-2 border-ink/10 px-3 py-2">
          <p className="flex-1 truncate text-sm font-bold">📚 모모의 책 정리 퍼즐</p>
          {phase === "playing" && (
            <>
              <span className="ui-chip bg-white px-2 py-0.5 text-sm font-bold" aria-label={`점수 ${score}`}>
                📚 {score}
              </span>
              <span className="text-sm tracking-tight" aria-label={`하트 ${lives}개 남음`}>
                {Array.from({ length: LIVES }, (_, i) => (i < lives ? "❤️" : "🤍")).join("")}
              </span>
            </>
          )}
          <button onClick={quit} className="ui-btn flex h-9 w-9 items-center justify-center bg-white" aria-label="놀이 그만하기">
            <X size={17} />
          </button>
        </div>

        {/* 놀이판 */}
        <div className="relative flex-1 overflow-hidden bg-gradient-to-b from-[#FFF6E8] to-[#FFE9CC]">
          {/* 응원하는 모모 */}
          <div className="pointer-events-none absolute bottom-1 right-1 flex items-end gap-1">
            {flash && Date.now() - flash.at < 900 && (
              <span key={`bubble-${flash.at}`} className={`ui-card anim-bubble mb-10 bg-white px-2 py-1 text-xs font-bold ${flash.kind === "ok" ? "text-emerald-600" : "text-rose-500"}`}>
                {flash.text}
              </span>
            )}
            <span className={`relative block h-20 w-20 ${happy ? "anim-dance" : flash && flash.kind !== "ok" ? "anim-shake" : ""}`} key={`momo-${flash?.at ?? 0}`}>
              <CharacterArt character={momo} equipped={{ ...profile.equipped, background: null }} happy={happy} idle className="h-full w-full" />
            </span>
          </div>

          {phase === "playing" && book && meta && (
            <div
              key={`${book.title}-${score}-${lives}`}
              className={`absolute left-1/2 flex w-40 -translate-x-1/2 items-center gap-2 rounded-xl border-[3px] border-ink px-2.5 py-2 shadow-[0_4px_0_rgba(92,58,33,0.35)] ${flash && flash.kind === "wrong" ? "anim-shake" : ""}`}
              style={{ top: `calc(${y * 100}% * 0.78)`, background: SHELF[book.genre].book }}
            >
              <span className="text-2xl">{meta.emoji}</span>
              <span className="min-w-0 flex-1 text-[13px] font-bold leading-tight">
                {book.mine && <span className="mr-0.5 text-amber-600">⭐</span>}
                {book.title}
              </span>
            </div>
          )}

          {phase === "ready" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center">
              <span className="text-5xl">📚</span>
              <p className="text-lg font-bold">도서관에 책이 와르르 쏟아졌어!</p>
              <p className="text-sm leading-relaxed text-ink/75">
                떨어지는 책을 보고 아래의 <b>알맞은 분야 책장</b>을 눌러 정리해 줘.
                <br />
                ⭐ 표시는 내가 읽은 책이야. 틀리거나 바닥에 떨어지면 ❤️ 가 하나 줄어요.
              </p>
              <p className="text-xs text-ink/60">
                최고 기록 📚 {info.best}권 · 오늘 남은 놀이 {info.playsLeft} / {DAILY_PLAYS}판
              </p>
              {info.playsLeft > 0 ? (
                <button onClick={start} className="ui-btn mt-1 bg-[#F6AD55] px-8 py-3 text-lg font-bold text-white">
                  시작하기
                </button>
              ) : (
                <p className="ui-card bg-white px-3 py-2 text-sm font-bold text-orange-700">오늘 놀이는 다 했어요! 책을 읽고 내일 또 만나요 📖</p>
              )}
            </div>
          )}

          {phase === "over" && (
            <div className="anim-pop absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center">
              <span className="text-5xl">{newBest ? "🏆" : "🎉"}</span>
              <p className="text-lg font-bold">책 {score}권을 정리했어!</p>
              {newBest ? <p className="text-sm font-bold text-orange-600">새로운 최고 기록이다냥!</p> : <p className="text-sm text-ink/70">최고 기록은 📚 {info.best}권이야.</p>}
              <p className="text-xs text-ink/60">
                오늘 남은 놀이 {info.playsLeft} / {DAILY_PLAYS}판
              </p>
              <div className="mt-1 flex gap-2">
                {info.playsLeft > 0 && (
                  <button onClick={start} className="ui-btn bg-[#F6AD55] px-5 py-2.5 font-bold text-white">
                    한 판 더
                  </button>
                )}
                <button onClick={onClose} className="ui-btn bg-white px-5 py-2.5 font-bold">
                  그만하기
                </button>
              </div>
              {info.playsLeft === 0 && <p className="text-xs text-ink/60">오늘 놀이는 다 했어요. 책을 읽고 내일 또 만나요 📖</p>}
            </div>
          )}
        </div>

        {/* 분야 책장 */}
        <div className="grid grid-cols-4 gap-2 border-t-2 border-ink/10 bg-white/70 p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
          {SORT_GENRES.map((id, i) => {
            const m = GENRE_META[id];
            const glow = flash && flash.genre === id && Date.now() - flash.at < 750;
            return (
              <button
                key={id}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  shelve(id);
                }}
                disabled={phase !== "playing"}
                aria-label={`${m.short} 책장 (${i + 1})`}
                className={`ui-btn flex touch-manipulation select-none flex-col items-center gap-0.5 py-3 font-bold ${glow ? (flash?.kind === "ok" ? "anim-pop" : "anim-wiggle") : ""}`}
                style={{ background: SHELF[id].bg, ["--ring" as string]: glow ? SHELF[id].ring : undefined }}
              >
                <span className="text-2xl">{m.emoji}</span>
                <span className="text-sm">{m.short}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}
