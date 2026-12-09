"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, Cloud, CloudOff, ShieldCheck } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { GENRE_META } from "@/lib/genres";
import { nextGoal } from "@/lib/unlock";
import { CatAvatar } from "./CatAvatar";
import { ITEM_ART } from "./itemArt";

const CHEERS = [
  "책 읽는 너, 정말 멋져! 📚",
  "오늘은 어떤 이야기를 만날까? ✨",
  "한 장 한 장 넘길 때마다 쑥쑥 자라는 중이야!",
  "냥~ 같이 책 읽자옹! 🐾",
  "책 속에는 신기한 세상이 가득해!",
  "다 읽으면 나한테 꼭 이야기해 줘!",
  "천천히 읽어도 괜찮아, 끝까지 가 보자!",
  "궁금한 게 생기면 책에게 물어봐! 🔍",
  "너랑 책 읽는 시간이 제일 좋아 💛",
  "오늘도 한 권 도전! 할 수 있어!",
];

/** 화면 상단 40%: 배경 + 고양이 + 헤더 + 말풍선 */
export function CatStage({ onParentMode }: { onParentMode: () => void }) {
  const { state, books, stats, cloud } = useAppState();
  const [bubble, setBubble] = useState<string | null>(null);
  const [jumpKey, setJumpKey] = useState(0);
  const [happy, setHappy] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const pending = books.filter((b) => b.status === "PENDING").length;
  const bg = state.equipped.background;

  function pickMessage() {
    const pool = [...CHEERS];
    const goal = nextGoal(state.ownedItemIds, stats);
    if (goal) {
      const c = goal.item.condition;
      const kind = c.type === "GENRE" ? `${GENRE_META[c.genre].short} 책` : "책";
      pool.push(`${kind} ${goal.remaining}권만 더 읽으면 '${goal.item.name}' 받을 수 있어! 🎁`);
    }
    if (pending > 0) pool.push(`부모님이 책 ${pending}권을 곧 확인해 주실 거야! ⏳`);
    if (stats.total > 0) pool.push(`벌써 책을 ${stats.total}권이나 읽었어! 대단해! 🎉`);
    let msg = pool[Math.floor(Math.random() * pool.length)];
    if (msg === bubble && pool.length > 1) msg = pool[(pool.indexOf(msg) + 1) % pool.length];
    return msg;
  }

  function handleCatClick() {
    timers.current.forEach(clearTimeout);
    setBubble(pickMessage());
    setJumpKey((k) => k + 1);
    setHappy(true);
    timers.current = [setTimeout(() => setHappy(false), 1200), setTimeout(() => setBubble(null), 3800)];
  }

  return (
    <section className="relative h-[40dvh] min-h-[220px] shrink-0 overflow-hidden">
      {/* 배경 레이어 */}
      {bg && ITEM_ART[bg] ? (
        <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
          {ITEM_ART[bg].art}
        </svg>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-amber-100 via-orange-50 to-rose-100" />
      )}

      {/* 헤더 */}
      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between p-3">
        <div className="flex items-center gap-2 rounded-full bg-white/85 px-3 py-1.5 shadow-sm backdrop-blur">
          <span className="font-display text-lg text-orange-600">🐾 냥이 책방</span>
          <span className="flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-700">
            <BookOpen size={12} /> {stats.total}권
          </span>
          {cloud.email &&
            (cloud.status === "offline" || cloud.status === "error" ? (
              <CloudOff size={15} className="text-amber-500" aria-label="클라우드 저장 안 됨" />
            ) : (
              <Cloud size={15} className={`text-sky-500 ${cloud.status === "syncing" ? "animate-pulse" : ""}`} aria-label="클라우드에 저장 중" />
            ))}
        </div>
        <button
          onClick={onParentMode}
          className="flex items-center gap-1 rounded-full bg-white/85 px-3 py-1.5 text-sm font-bold text-slate-600 shadow-sm backdrop-blur transition hover:bg-white active:scale-95"
        >
          <ShieldCheck size={16} className="text-indigo-500" />
          부모 모드
          {pending > 0 && <span className="ml-0.5 rounded-full bg-rose-500 px-1.5 text-[11px] text-white">{pending}</span>}
        </button>
      </header>

      {/* 고양이 */}
      <div className="absolute inset-x-0 bottom-0 top-14 flex items-end justify-center">
        <div className="relative h-full max-h-[340px] aspect-square">
          {bubble && (
            <div
              key={jumpKey}
              className="anim-bubble absolute left-1/2 -top-1 z-30 w-max max-w-[min(260px,80vw)] -translate-x-1/2 rounded-2xl border-2 border-orange-200 bg-white px-3 py-2 text-center text-sm font-bold leading-snug text-slate-700 shadow-lg sm:left-[78%]"
            >
              {bubble}
              <span className="absolute -bottom-2 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-orange-200 bg-white sm:left-6" />
            </div>
          )}
          <button
            key={jumpKey}
            onClick={handleCatClick}
            aria-label="고양이 쓰다듬기"
            className={`h-full w-full cursor-pointer outline-none ${jumpKey ? "anim-jump" : ""}`}
          >
            <CatAvatar equipped={state.equipped} happy={happy} className="h-full w-full drop-shadow-md" />
          </button>
          {happy &&
            [0, 1, 2].map((i) => (
              <span
                key={`${jumpKey}-${i}`}
                className="anim-heart pointer-events-none absolute text-xl"
                style={{ left: `${30 + i * 20}%`, top: "35%", animationDelay: `${i * 120}ms` }}
              >
                {i === 1 ? "💛" : "💗"}
              </span>
            ))}
        </div>
      </div>
    </section>
  );
}
