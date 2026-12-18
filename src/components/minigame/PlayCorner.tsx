"use client";

import { useState } from "react";
import { Heart, Lock } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { CharacterArt } from "@/components/art/Art";
import { AFFINITY_LEVELS, getCharacterSafe } from "@/data/catalog";
import { affinityLevel } from "@/lib/progress";
import { MINI_GAMES } from "@/lib/minigame";
import { BookSortGame } from "./BookSortGame";

/** 🎮 친구와 놀이: 캐릭터 친밀도 하트가 차면 열리는 미니게임 목록 (옷장 탭) */
export function PlayCorner() {
  const { profile } = useAppState();
  const [playing, setPlaying] = useState<string | null>(null);

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-bold">🎮 친구와 놀이</h3>
      {MINI_GAMES.map((game) => {
        const c = getCharacterSafe(game.characterId);
        const met = profile.unlockedCharacterIds.includes(c.id);
        const xp = profile.characterAffinity[c.id] ?? 0;
        const level = affinityLevel(xp);
        const open = met && level >= game.needLevel;
        const needXp = AFFINITY_LEVELS[game.needLevel - 1] ?? 0;
        return (
          <button
            key={game.id}
            type="button"
            onClick={() => open && setPlaying(game.id)}
            aria-disabled={!open}
            className={`ui-btn flex items-center gap-3 p-2.5 text-left ${open ? "bg-[#FFF3A8]" : "bg-white"}`}
          >
            <span className="relative h-14 w-14 shrink-0 rounded-xl bg-[#FFF1E2]">
              <CharacterArt character={c} equipped={open ? { ...profile.equipped, background: null } : {}} dim={!met} idle={open} className="h-full w-full" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-sm font-bold">
                {game.emoji} {met ? game.name : "??? 의 놀이"}
              </span>
              {open ? (
                <span className="text-[11px] leading-snug text-ink/70">{game.description}</span>
              ) : (
                <span className="flex items-center gap-1 text-[11px] font-bold text-[#E0384A]">
                  <Lock size={11} />
                  {met ? (
                    <>
                      {c.name} 친밀도 <Heart size={10} className="fill-[#FF5A5F] text-ink" /> {game.needLevel}개에서 열려요 (XP {Math.min(xp, needXp)}/{needXp})
                    </>
                  ) : (
                    "먼저 이 친구를 만나야 열려요"
                  )}
                </span>
              )}
            </span>
            {open && <span className="ui-chip shrink-0 bg-[#F6AD55] px-2.5 py-1 text-xs font-bold text-white">놀기 ▶</span>}
          </button>
        );
      })}
      <p className="text-[11px] text-ink/60">친구의 친밀도 하트를 채우면 새 놀이가 열려요. 놀이는 하루에 3판까지예요.</p>
      {playing === "book-sort" && <BookSortGame onClose={() => setPlaying(null)} />}
    </section>
  );
}
