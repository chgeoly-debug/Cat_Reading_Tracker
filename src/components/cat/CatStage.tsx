"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, Cloud, CloudOff, ShieldCheck } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { GENRE_META } from "@/lib/genres";
import { getItemSafe } from "@/data/catalog";
import { nextGoal, nextStage } from "@/lib/unlock";
import { HybridAssetRenderer } from "@/components/asset/HybridAssetRenderer";
import { CharacterAvatar } from "./CharacterAvatar";
import { WorldStage } from "./WorldStage";

/** 모든 캐릭터가 함께 쓰는 응원 문구 (캐릭터 고유 문구는 catalog/characters.ts 의 cheers) */
const COMMON_CHEERS = [
  "오늘은 어떤 이야기를 만날까? ✨",
  "책 속에는 신기한 세상이 가득해!",
  "천천히 읽어도 괜찮아, 끝까지 가 보자!",
  "오늘도 한 권 도전! 할 수 있어!",
];

/** 화면 상단 40%: 배경(아이템 또는 세계관) + 파트너 캐릭터 + 헤더 + 말풍선 */
export function CatStage({ onParentMode }: { onParentMode: () => void }) {
  const { state, books, stats, cloud, partner } = useAppState();
  const [bubble, setBubble] = useState<string | null>(null);
  const [jumpKey, setJumpKey] = useState(0);
  const [happy, setHappy] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const pending = books.filter((b) => b.status === "PENDING").length;
  const bgItem = getItemSafe(state.equipped.background);

  function pickMessage() {
    const pool = [...partner.cheers, ...COMMON_CHEERS];
    const goal = nextGoal(state.ownedItemIds, stats);
    if (goal) {
      const c = goal.item.condition;
      const kind = c.type === "GENRE" ? `${GENRE_META[c.genre].short} 책` : "책";
      pool.push(`${kind} ${goal.remaining}권만 더 읽으면 '${goal.item.name}' 받을 수 있어! 🎁`);
    }
    const ns = nextStage(stats);
    if (ns && !bgItem) pool.push(`책 ${ns.remaining}권만 더 읽으면 도서관이 더 환해질 거야! 🌈`);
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
      {bgItem?.slot === "background" ? (
        <HybridAssetRenderer asset={bgItem.asset} fit="slice" className="absolute inset-0 h-full w-full" />
      ) : (
        <WorldStage unlockedStageIds={state.unlockedStageIds} />
      )}

      {/* 헤더 */}
      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between p-3">
        <div className="flex items-center gap-2 rounded-full bg-white/85 px-3 py-1.5 shadow-sm backdrop-blur">
          <span className="font-display text-lg text-orange-600">🐾 냥이 책방</span>
          <span className="flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-700">
            <BookOpen size={12} /> {stats.total}권
          </span>
          <span className="rounded-full bg-pink-100 px-2 py-0.5 text-xs font-bold text-pink-600" title="별사탕">
            🍬 {state.starCandies}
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
            aria-label={`${partner.name} 쓰다듬기`}
            className={`h-full w-full cursor-pointer outline-none ${jumpKey ? "anim-jump" : ""}`}
          >
            <CharacterAvatar character={partner} equipped={state.equipped} happy={happy} className="h-full w-full" />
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
