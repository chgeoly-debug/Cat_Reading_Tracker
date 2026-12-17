"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Cloud, CloudOff, Lock } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { GENRE_META } from "@/lib/genres";
import { LIBRARY_SCENE_ID, SNACK, getItemSafe } from "@/data/catalog";
import { nextGoal, nextStage, townScene } from "@/lib/progress";
import { CharacterArt, ItemArt, SceneArt } from "@/components/art/Art";
import { profileEmoji } from "@/components/profile/TribeBadge";
import { useSpeaking } from "@/lib/speech";

/** 모든 캐릭터가 함께 쓰는 응원 문구 (캐릭터 고유 문구는 catalog/characters.ts 의 cheers) */
const COMMON_CHEERS = [
  "오늘은 어떤 이야기를 만날까? ✨",
  "책을 읽으면 잃어버린 색깔이 돌아와!",
  "천천히 읽어도 괜찮아, 끝까지 가 보자!",
  "먼지 뭉치 몬스터, 책으로 물리치자!",
];

/**
 * 화면 상단 40%: 지금 머무는 마을 (또는 배경 아이템) + 메인 캐릭터와 파트너 캐릭터
 *  헤더 [🐱 첫째 ▾] [📍 마을 · 복원 %] [🍬 별사탕] … [🔒 부모 모드]
 *  캐릭터를 누르면 춤 + 말풍선, 오른쪽 아래 [🍬 간식 주기] (메인 캐릭터에게)
 */
export function TopStage({ onProfiles, onCandy, onParentMode }: { onProfiles: () => void; onCandy: () => void; onParentMode: () => void }) {
  const { profile, profiles, progress, stats, stage, partner, buddy, region, cloud, feedSnack } = useAppState();
  const [bubble, setBubble] = useState<string | null>(null);
  /** 말하는 캐릭터: main / buddy */
  const [speaker, setSpeaker] = useState<"main" | "buddy">("main");
  const [dance, setDance] = useState(0);
  const [buddyDance, setBuddyDance] = useState(0);
  const [happy, setHappy] = useState(false);
  const [munch, setMunch] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // 🎙️ AI 사서 인터뷰에서 질문을 읽어 주는 동안: 메인 캐릭터가 반짝이며 입을 오물오물
  const talking = useSpeaking();
  const [mouth, setMouth] = useState(false);
  useEffect(() => {
    if (!talking) {
      setMouth(false);
      return;
    }
    const id = setInterval(() => setMouth((m) => !m), 230);
    return () => clearInterval(id);
  }, [talking]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  // 프로필이 바뀌면 말풍선 정리
  useEffect(() => {
    timers.current.forEach(clearTimeout);
    setBubble(null);
    setHappy(false);
  }, [profile.childProfileId]);

  const pendingAll = profiles.flatMap((p) => p.books).filter((b) => b.status === "PENDING" && !b.deletedAt).length;
  const bgItem = getItemSafe(profile.equipped.background);
  const scene = townScene(region, progress, stage);

  function say(msg: string, ms = 3600, who: "main" | "buddy" = "main") {
    timers.current.forEach(clearTimeout);
    setSpeaker(who);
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
    const town = progress.towns[region.id];
    const quest = town?.quests.find((q) => !q.complete);
    if (quest) pool.push(`${region.name} 퀘스트 '${quest.quest.name}'까지 ${quest.target - quest.current}권! 📜`);
    else if (town?.boss?.appeared && !town.boss.defeated) pool.push(`${town.boss.boss.name}이(가) 나타났어! 여기서 책을 읽어서 정화하자! 👾`);
    if (!buddy && profile.unlockedCharacterIds.length > 1) pool.push("옷장에서 파트너를 고르면 같이 읽을 수 있어! 🤝");
    let msg = pool[Math.floor(Math.random() * pool.length)];
    if (msg === bubble && pool.length > 1) msg = pool[(pool.indexOf(msg) + 1) % pool.length];
    return msg;
  }

  function tapPartner() {
    setDance((d) => d + 1);
    say(pickMessage());
  }

  function tapBuddy() {
    if (!buddy) return;
    setBuddyDance((d) => d + 1);
    const pool = [...buddy.cheers, `내 패시브는 '${buddy.passive.name}'! ${buddy.passive.description} ✨`, `${partner.name}, 우리 같이 읽자!`];
    say(pool[Math.floor(Math.random() * pool.length)], 3600, "buddy");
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
      {/* 배경: 배경 아이템을 입었으면 그것, 아니면 지금 머무는 마을 (책을 읽을수록 색이 돌아옴) */}
      {bgItem?.slot === "background" ? (
        <ItemArt itemId={bgItem.id} className="absolute inset-0 h-full w-full" />
      ) : (
        <SceneArt key={region.id} sceneId={scene.sceneId ?? LIBRARY_SCENE_ID} level={scene.level} />
      )}

      {/* 헤더 */}
      <header className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={onProfiles} className="flex items-center gap-1 rounded-full bg-white/85 shadow-sm backdrop-blur transition active:scale-95 px-3 py-1.5 text-sm font-bold text-orange-600" aria-label="프로필 바꾸기">
            <span>{profileEmoji(profile)}</span>
            <span className="max-w-[5.5rem] truncate">{profile.name}</span>
            <ChevronDown size={14} />
          </button>
          <span className="rounded-full bg-white/85 px-2.5 py-1 text-xs font-bold text-slate-600 shadow-sm backdrop-blur" title={`${region.name} 복원 ${scene.percent}%`}>
            {region.emoji} <span className="hidden sm:inline">{region.name} </span>
            {scene.percent}%
          </span>
          <button onClick={onCandy} className="rounded-full bg-white/85 shadow-sm backdrop-blur transition active:scale-95 px-2.5 py-1 text-xs font-bold text-rose-500" aria-label={`별사탕 ${progress.starCandies}개`}>
            🍬 {Math.max(0, progress.starCandies)}
          </button>
          {cloud.email &&
            (cloud.status === "offline" || cloud.status === "error" ? (
              <CloudOff size={16} className="text-[#FF9F43]" aria-label="클라우드 저장 안 됨" />
            ) : (
              <Cloud size={16} className={`text-white ${cloud.status === "syncing" ? "animate-pulse" : ""}`} aria-label="클라우드에 저장 중" />
            ))}
        </div>
        <button onClick={onParentMode} className="flex shrink-0 items-center gap-1 rounded-full bg-white/85 shadow-sm backdrop-blur transition active:scale-95 px-3 py-1.5 text-xs font-bold text-slate-600">
          <Lock size={13} className="text-indigo-500" /> 부모 모드
          {pendingAll > 0 && <span className="ml-0.5 rounded-full bg-rose-500 px-1.5 text-[11px] text-white">{pendingAll}</span>}
        </button>
      </header>

      {/* 메인 캐릭터 + 파트너 캐릭터 */}
      <div className="absolute inset-x-0 bottom-3 top-14 flex items-end justify-center">
        <div className="relative flex h-full items-end">
          {bubble && (
            <div
              key={`${speaker}-${dance}-${buddyDance}-${munch}-${bubble}`}
              className={`ui-card anim-bubble absolute -top-1 z-30 w-max max-w-[min(250px,78vw)] -translate-x-1/2 bg-white px-3 py-2 text-center text-[13px] leading-snug ${
                speaker === "buddy" ? "left-[78%]" : buddy ? "left-[34%]" : "left-1/2 sm:left-[80%]"
              }`}
            >
              {bubble}
            </div>
          )}
          <div className={`relative aspect-square h-full max-h-[300px] ${talking ? "anim-talk" : ""}`}>
            {talking && (
              <>
                <span className="anim-talk-glow pointer-events-none absolute inset-[12%] rounded-full" aria-hidden />
                {[
                  [8, 18, 0],
                  [80, 12, 0.3],
                  [88, 52, 0.6],
                  [4, 56, 0.9],
                ].map(([x, y, d], i) => (
                  <span key={i} className="anim-twinkle pointer-events-none absolute z-10 text-lg" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} aria-hidden>
                    ✨
                  </span>
                ))}
                <span className="ui-chip pointer-events-none absolute -top-1 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap bg-white px-2 text-[11px] font-bold text-orange-600">🎙️ 사서가 질문하는 중</span>
              </>
            )}
            <button onClick={tapPartner} aria-label={`메인 ${partner.name} 쓰다듬기`} className="h-full w-full cursor-pointer outline-none">
              <span key={munch} className={`block h-full w-full ${munch ? "anim-munch" : ""}`}>
                <CharacterArt character={partner} equipped={profile.equipped} happy={talking ? mouth : happy && speaker === "main"} dance={dance} className="h-full w-full" />
              </span>
            </button>
            {happy &&
              speaker === "main" &&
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
          {buddy && (
            <div className="relative -ml-[6%] aspect-square h-[64%] max-h-[190px]">
              <button onClick={tapBuddy} aria-label={`파트너 ${buddy.name} 쓰다듬기`} className="h-full w-full cursor-pointer outline-none">
                <CharacterArt character={buddy} equipped={{}} happy={happy && speaker === "buddy"} dance={buddyDance} className="h-full w-full" />
              </button>
              <span className="ui-chip pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white px-1.5 text-[10px] font-bold">
                🤝 {buddy.passive.name}
              </span>
              {happy &&
                speaker === "buddy" &&
                [0, 1].map((i) => (
                  <span key={`${buddyDance}-${i}`} className="anim-heart pointer-events-none absolute text-lg" style={{ left: `${35 + i * 25}%`, top: "30%", animationDelay: `${i * 120}ms` }}>
                    💗
                  </span>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* 간식 주기 */}
      <button onClick={snack} className="ui-btn absolute right-3 top-14 z-20 flex items-center gap-1 bg-[#FFF3A8] px-2.5 py-1.5 text-xs font-bold">
        🍬 간식 주기
        {munch > 0 && (
          <span key={munch} className="anim-candy-fly pointer-events-none absolute -left-1 -top-2 text-lg" style={{ ["--dx" as string]: buddy ? "-190px" : "-110px", ["--dy" as string]: "90px" }}>
            🍬
          </span>
        )}
      </button>
    </section>
  );
}
