"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Cloud, CloudOff, Lock } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { GENRE_META } from "@/lib/genres";
import { LIBRARY_SCENE_ID, SNACK, getItemSafe } from "@/data/catalog";
import { nextGoal, nextStage } from "@/lib/progress";
import { PixelCharacter, PixelItem, PixelScene } from "@/components/pixel/PixelArt";
import { profileEmoji } from "@/components/profile/TribeBadge";

/** 모든 캐릭터가 함께 쓰는 응원 문구 (캐릭터 고유 문구는 catalog/characters.ts 의 cheers) */
const COMMON_CHEERS = [
  "오늘은 어떤 이야기를 만날까? ✨",
  "책을 읽으면 잃어버린 색깔이 돌아와!",
  "천천히 읽어도 괜찮아, 끝까지 가 보자!",
  "먼지 뭉치 몬스터, 책으로 물리치자!",
];

/**
 * 화면 상단 40%: 파트너의 방 (별빛 중앙 도서관 또는 배경 아이템)
 *  헤더 [🐱 첫째 ▾] [🌍 도서관 복원 %] [🍬 별사탕] … [🔒 부모 모드]
 *  파트너를 누르면 춤 + 말풍선, 오른쪽 아래 [🍬 간식 주기]
 */
export function TopStage({ onProfiles, onCandy, onParentMode }: { onProfiles: () => void; onCandy: () => void; onParentMode: () => void }) {
  const { profile, profiles, progress, stats, stage, partner, cloud, feedSnack } = useAppState();
  const [bubble, setBubble] = useState<string | null>(null);
  const [dance, setDance] = useState(0);
  const [happy, setHappy] = useState(false);
  const [munch, setMunch] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  // 프로필이 바뀌면 말풍선 정리
  useEffect(() => {
    timers.current.forEach(clearTimeout);
    setBubble(null);
    setHappy(false);
  }, [profile.childProfileId]);

  const pendingAll = profiles.flatMap((p) => p.books).filter((b) => b.status === "PENDING" && !b.deletedAt).length;
  const bgItem = getItemSafe(profile.equipped.background);

  function say(msg: string, ms = 3600) {
    timers.current.forEach(clearTimeout);
    setBubble(msg);
    setHappy(true);
    timers.current = [setTimeout(() => setHappy(false), 1200), setTimeout(() => setBubble(null), ms)];
  }

  function pickMessage() {
    const pool = [...partner.cheers, ...COMMON_CHEERS];
    const goal = nextGoal(profile.ownedItemIds, progress.ctx);
    if (goal) {
      const c = goal.item.condition;
      const kind = c.type === "GENRE" ? `${GENRE_META[c.genre].short} 책` : "책";
      pool.push(`${kind} ${goal.remaining}권만 더 읽으면 '${goal.item.name}' 받을 수 있어! 🎁`);
    }
    const ns = nextStage(stats);
    if (ns) pool.push(`책 ${ns.remaining}권만 더 읽으면 도서관에 색이 더 돌아와! 🌈`);
    if (progress.recruitAvailable) pool.push("새 동물 사서를 데려올 수 있어! 🧩 도감에 가 보자!");
    if (progress.starCandies >= SNACK.cost) pool.push("별사탕 간식 주면 우리 더 친해질 수 있어! 🍬");
    const mine = profile.books.filter((b) => b.status === "PENDING" && !b.deletedAt).length;
    if (mine > 0) pool.push(`부모님이 책 ${mine}권을 곧 확인해 주실 거야! ⏳`);
    if (stats.total > 0) pool.push(`벌써 책을 ${stats.total}권이나 읽었어! 대단해! 🎉`);
    let msg = pool[Math.floor(Math.random() * pool.length)];
    if (msg === bubble && pool.length > 1) msg = pool[(pool.indexOf(msg) + 1) % pool.length];
    return msg;
  }

  function tapPartner() {
    setDance((d) => d + 1);
    say(pickMessage());
  }

  function snack() {
    if (!feedSnack()) {
      say(`별사탕이 ${SNACK.cost}개 필요해! 책을 읽으면 받을 수 있어 📚`);
      return;
    }
    setMunch((m) => m + 1);
    say(`냠냠! 고마워! 친밀도 +${SNACK.xp} 💗`);
  }

  return (
    <section className="relative h-[40dvh] min-h-[240px] shrink-0 overflow-hidden bg-night">
      {/* 배경: 배경 아이템을 입었으면 그것, 아니면 별빛 중앙 도서관 (책을 읽을수록 색이 돌아옴) */}
      {bgItem?.slot === "background" ? (
        <PixelItem itemId={bgItem.id} className="absolute inset-0 h-full w-full" />
      ) : (
        <PixelScene sceneId={LIBRARY_SCENE_ID} level={stage.coloredGroups} />
      )}

      {/* 헤더 */}
      <header className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={onProfiles} className="px-btn flex items-center gap-1 bg-paper px-2.5 py-1.5 text-sm font-bold" aria-label="프로필 바꾸기">
            <span>{profileEmoji(profile)}</span>
            <span className="max-w-[5.5rem] truncate">{profile.name}</span>
            <ChevronDown size={14} />
          </button>
          <span className="px-chip bg-[#C6E6FB] px-2 py-1 text-xs font-bold" title="도서관 복원">
            🌍 {stage.percent}%
          </span>
          <button onClick={onCandy} className="px-btn bg-[#FFB4C2] px-2 py-1 text-xs font-bold" aria-label={`별사탕 ${progress.starCandies}개`}>
            🍬 {Math.max(0, progress.starCandies)}
          </button>
          {cloud.email &&
            (cloud.status === "offline" || cloud.status === "error" ? (
              <CloudOff size={16} className="text-[#F28C38]" aria-label="클라우드 저장 안 됨" />
            ) : (
              <Cloud size={16} className={`text-white ${cloud.status === "syncing" ? "animate-pulse" : ""}`} aria-label="클라우드에 저장 중" />
            ))}
        </div>
        <button onClick={onParentMode} className="px-btn flex shrink-0 items-center gap-1 bg-[#D8C8F4] px-2.5 py-1.5 text-xs font-bold">
          <Lock size={13} /> 부모 모드
          {pendingAll > 0 && <span className="px-chip ml-0.5 bg-[#E05A4F] px-1 text-[10px] text-white">{pendingAll}</span>}
        </button>
      </header>

      {/* 파트너 */}
      <div className="absolute inset-x-0 bottom-3 top-14 flex items-end justify-center">
        <div className="relative aspect-square h-full max-h-[300px]">
          {bubble && (
            <div
              key={`${dance}-${munch}-${bubble}`}
              className="px-box anim-bubble absolute left-1/2 -top-1 z-30 w-max max-w-[min(250px,78vw)] -translate-x-1/2 bg-white px-3 py-2 text-center text-[13px] leading-snug sm:left-[80%]"
            >
              {bubble}
            </div>
          )}
          <button onClick={tapPartner} aria-label={`${partner.name} 쓰다듬기`} className="h-full w-full cursor-pointer outline-none">
            <span key={munch} className={`block h-full w-full ${munch ? "anim-px-munch" : ""}`}>
              <PixelCharacter character={partner} equipped={profile.equipped} happy={happy} dance={dance} className="h-full w-full" />
            </span>
          </button>
          {happy &&
            [0, 1, 2].map((i) => (
              <span
                key={`${dance}-${munch}-${i}`}
                className="anim-heart pointer-events-none absolute text-xl"
                style={{ left: `${30 + i * 20}%`, top: "35%", animationDelay: `${i * 120}ms` }}
              >
                {i === 1 ? "💛" : "💗"}
              </span>
            ))}
        </div>
      </div>

      {/* 간식 주기 */}
      <button onClick={snack} className="px-btn absolute bottom-6 right-3 z-20 flex items-center gap-1 bg-[#FFF1B3] px-3 py-2 text-sm font-bold">
        🍬 간식 주기
        {munch > 0 && (
          <span key={munch} className="anim-candy-fly pointer-events-none absolute -left-1 -top-2 text-lg" style={{ ["--dx" as string]: "-110px", ["--dy" as string]: "-70px" }}>
            🍬
          </span>
        )}
      </button>
    </section>
  );
}
