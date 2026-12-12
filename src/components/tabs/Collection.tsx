"use client";

import { Check, Lock } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import {
  CHARACTERS,
  ITEMS,
  PIECES_PER_PUZZLE,
  PUZZLES,
  RECRUIT_MILESTONES,
  REGIONS,
  TRIBES,
  WORLD_MAP_CONDITION,
  getCharacterSafe,
  getItemSafe,
} from "@/data/catalog";
import { conditionLabel, getProgress } from "@/lib/progress";
import { PixelCharacter, PixelItem, PixelPuzzle, PixelScene, PixelSprite } from "@/components/pixel/PixelArt";
import { profileEmoji } from "@/components/profile/TribeBadge";
import { LockedInfo } from "./Wardrobe";

function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-end justify-between gap-2">
        <h3 className="font-bold">{title}</h3>
        {sub && <span className="text-[11px] text-ink/60">{sub}</span>}
      </div>
      {children}
    </section>
  );
}

/** 🧩 비밀 책장 퍼즐 (2x2) */
function Puzzles() {
  const { progress } = useAppState();
  const curIdx = Math.max(0, progress.puzzles.findIndex((p) => !p.complete));
  const allDone = progress.puzzles.every((p) => p.complete);
  const cur = PUZZLES[allDone ? PUZZLES.length - 1 : curIdx];
  const st = progress.puzzles[PUZZLES.indexOf(cur)];
  const reward = getItemSafe(cur.rewardItemId);
  return (
    <Section title="🧩 비밀 퍼즐" sub={`모은 조각 ${progress.puzzlePieces}개`}>
      <div className="px-box flex gap-4 bg-white p-3">
        <PixelPuzzle asset={cur.picture} pieces={st.pieces} cacheKey={cur.id} className="w-36 shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
          <span className="text-sm font-bold">{cur.name}</span>
          <span className="text-xs text-ink/70">
            조각 {st.pieces} / {PIECES_PER_PUZZLE}
          </span>
          <span className="text-[11px] leading-relaxed text-ink/60">책 1권 = 조각 1개 · 🦉 익인족 파트너와 과학·문학을 읽으면 +1</span>
          {reward && (
            <span className="mt-1 flex items-center gap-2">
              <span className="px-chip h-10 w-10 shrink-0 bg-[#FFF1B3] p-0.5">
                <PixelItem itemId={reward.id} locked={!st.complete} className="h-full w-full" />
              </span>
              <span className="text-[11px] font-bold">
                {st.complete ? "✅ " : "완성 보상 · "}전설 『{reward.name}』
              </span>
            </span>
          )}
        </div>
      </div>
      <div className="flex gap-2.5 px-1">
        {PUZZLES.map((p, i) => {
          const s = progress.puzzles[i];
          return (
            <span key={p.id} className={`px-chip flex-1 px-1 py-1 text-center text-[10px] ${s.complete ? "bg-[#BDEBD2]" : i === curIdx ? "bg-[#FFF1B3]" : "bg-[#F4EFE6] text-ink/50"}`}>
              {s.complete ? "✅" : i === curIdx ? "⏳" : "🔒"} {p.name}
            </span>
          );
        })}
      </div>
    </Section>
  );
}

/** 🐾 동물 사서단: 종족 대표 사서 + 손님 사서, 3권·6권마다 영입 */
function Librarians() {
  const { profile, progress, recruitTribe } = useAppState();
  const joined = new Set(progress.joinedTribes);
  const guests = CHARACTERS.filter((c) => c.condition.type !== "TRIBE");
  const nextSlot = RECRUIT_MILESTONES.find((m) => progress.stats.total < m);
  return (
    <Section title="🐾 동물 사서단" sub={nextSlot ? `다음 영입: 책 ${nextSlot}권` : "영입 자리를 모두 열었어요"}>
      {progress.recruitAvailable > 0 && (
        <div className="px-box anim-pop bg-[#FFF1B3] p-3 text-center">
          <p className="text-sm font-bold">🎉 새 동물 사서를 영입할 수 있어요!</p>
          <p className="text-[11px] text-ink/70">아래에서 데려올 종족의 [영입하기] 를 눌러 주세요</p>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3.5 px-1">
        {TRIBES.map((t) => {
          const leader = getCharacterSafe(t.leaderId);
          const isJoined = joined.has(t.id) || profile.unlockedCharacterIds.includes(leader.id);
          const canRecruit = progress.recruitAvailable > 0 && progress.recruitableTribes.includes(t.id);
          const hiddenLocked = !!t.hidden && !isJoined;
          const hp = t.hidden ? getProgress(t.hidden.condition, progress.ctx) : null;
          return (
            <div key={t.id} className="px-box flex flex-col items-center gap-1 p-2" style={{ background: isJoined ? `${t.color}55` : "#F4EFE6" }}>
              <div className="relative h-20 w-20">
                <PixelCharacter character={leader} equipped={{}} dim={!isJoined} idle={isJoined} className="h-full w-full" />
                {isJoined && (
                  <span className="px-chip absolute -right-1 top-0 bg-[#5FAE84] p-0.5 text-white">
                    <Check size={11} strokeWidth={3} />
                  </span>
                )}
              </div>
              <span className="text-[13px] font-bold">{hiddenLocked ? "??? 정령족" : `${t.emoji} ${t.name}`}</span>
              <span className="text-[11px]">{hiddenLocked ? "???" : leader.name}</span>
              {profile.selectedTribe === t.id && <span className="text-[10px] font-bold text-[#D9682B]">내 종족</span>}
              {canRecruit ? (
                <button onClick={() => recruitTribe(t.id)} className="px-btn mt-1 bg-[#F7A65A] px-3 py-1 text-xs font-bold">
                  영입하기
                </button>
              ) : !isJoined && hp ? (
                <span className="w-full">
                  <LockedInfo label={conditionLabel(t.hidden!.condition)} current={hp.current} target={hp.target} />
                </span>
              ) : !isJoined ? (
                <span className="text-[10px] text-ink/50">
                  <Lock size={10} className="inline" /> 영입 대기
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
      {guests.map((c) => {
        const open = profile.unlockedCharacterIds.includes(c.id);
        const { current, target } = getProgress(c.condition, progress.ctx);
        return (
          <div key={c.id} className="px-box mx-1 flex items-center gap-3 bg-white p-2">
            <div className="h-14 w-14 shrink-0">
              <PixelCharacter character={c} equipped={{}} dim={!open} idle={open} className="h-full w-full" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[13px] font-bold">손님 사서 · {open ? c.name : "???"}</span>
              {open ? <span className="text-[11px] text-ink/60">{c.description}</span> : <LockedInfo label={conditionLabel(c.condition)} current={current} target={target} />}
            </div>
          </div>
        );
      })}
    </Section>
  );
}

/** 🗺️ 세계 지도 (4권부터) */
function WorldMap() {
  const { progress, stage } = useAppState();
  if (!progress.mapOpen) {
    const { current, target } = getProgress(WORLD_MAP_CONDITION, progress.ctx);
    return (
      <Section title="🗺️ 세계 지도">
        <div className="px-box flex flex-col items-center gap-1 bg-[#F4EFE6] p-4 text-center">
          <span className="text-3xl">🗺️🔒</span>
          <span className="text-sm font-bold">별빛 중앙 도서관을 100% 복원하면 지도가 열려요</span>
          <span className="w-40">
            <LockedInfo label={conditionLabel(WORLD_MAP_CONDITION)} current={current} target={target} />
          </span>
        </div>
      </Section>
    );
  }
  return (
    <Section title="🗺️ 세계 지도" sub={`먹물 ${progress.ink}방울`}>
      <div className="grid grid-cols-2 gap-3.5 px-1">
        {REGIONS.map((r) => {
          const lv = progress.regionLevels[r.id] ?? 0;
          const percent = r.resource === "library" ? stage.percent : lv * 25;
          const nextInk = r.thresholds?.find((t) => progress.ink < t);
          return (
            <div key={r.id} className="px-box flex flex-col bg-white">
              <div className="relative h-20 overflow-hidden">
                {r.sceneId ? (
                  <PixelScene sceneId={r.sceneId} level={r.resource === "library" ? stage.coloredGroups : lv} />
                ) : (
                  <div className="flex h-full items-center justify-center bg-[#DCD4CE] text-3xl opacity-60">{r.emoji}</div>
                )}
                {r.resource !== "none" && <span className="px-chip absolute right-1 top-1 bg-white px-1 text-[10px] font-bold">{percent}%</span>}
              </div>
              <div className="flex flex-col gap-0.5 p-2">
                <span className="text-[13px] font-bold">
                  {r.emoji} {r.name}
                </span>
                <span className="text-[10px] leading-snug text-ink/60">
                  {r.description}
                  {r.resource === "ink" && (nextInk ? ` · 다음 복원까지 먹물 ${nextInk - progress.ink}` : " · 완전히 복원!")}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

/** 👾 주간 협동 보스: 가족 합산 데미지 */
function WeeklyBoss() {
  const { worldProgress, profiles } = useAppState();
  const { boss, hp, damage, defeated, contributions, goalPerChild } = worldProgress.boss;
  const reward = ITEMS.find((i) => i.condition.type === "BOSS" && i.condition.order === worldProgress.bossDefeats + (defeated ? 0 : 1));
  const left = Math.max(0, hp - damage);
  return (
    <Section title="👾 주간 협동 보스" sub={`정화 ${worldProgress.bossDefeats}번`}>
      <div className="px-box flex flex-col gap-3 p-3" style={{ background: defeated ? "#D8C8F4" : "#4A4248" }}>
        <div className="flex items-center gap-3">
          <div className={`h-24 w-24 shrink-0 ${defeated ? "" : "anim-float"}`}>
            <PixelSprite asset={defeated ? boss.purifiedArt : boss.art} grid={{ w: 48, h: 48 }} cacheKey={`${boss.id}:${defeated ? "p" : "a"}`} className="h-full w-full" />
          </div>
          <div className={`flex min-w-0 flex-1 flex-col gap-1 ${defeated ? "" : "text-white"}`}>
            <span className="font-bold">{defeated ? `✨ ${boss.name} 정화 완료!` : boss.name}</span>
            <span className="text-[11px] leading-snug opacity-80">{defeated ? "이번 주 가족 모두 대단해요! 다음 주 월요일에 새 몬스터가 나타나요." : boss.description}</span>
            <span className="px-chip mt-1 h-3 bg-[#1E1A1C]" style={{ ["--pxc" as string]: "#1E1A1C" }}>
              <span className="px-bar block h-full bg-[#E05A4F] transition-[width] duration-700" style={{ width: `${(left / hp) * 100}%` }} />
            </span>
            <span className="text-[11px] opacity-80">
              HP {left} / {hp} · 아이 1명당 이번 주 {goalPerChild}권
            </span>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-2">
          {profiles.map((p) => {
            const n = contributions[p.childProfileId] ?? 0;
            const ok = p.profileType === "child" && n >= goalPerChild;
            return (
              <li key={p.childProfileId} className="px-chip flex items-center justify-between bg-white px-2 py-1 text-[11px]">
                <span className="truncate">
                  {profileEmoji(p)} {p.name}
                </span>
                <b>
                  {ok ? "✅ " : ""}
                  {n}
                  {p.profileType === "child" ? `/${goalPerChild}` : ""}권
                </b>
              </li>
            );
          })}
        </ul>
        {reward && (
          <div className="px-chip flex items-center gap-2 bg-[#FFF1B3] p-1.5">
            <span className="h-9 w-9 shrink-0">
              <PixelItem itemId={reward.id} locked={!defeated} className="h-full w-full" />
            </span>
            <span className="text-[11px] font-bold">{defeated ? `🎁 주말 특별 아이템 『${reward.name}』 획득!` : `정화하면 가족 모두에게 주말 특별 아이템 『${reward.name}』`}</span>
          </div>
        )}
      </div>
    </Section>
  );
}

/** 🧩 도감 */
export function Collection() {
  return (
    <div className="flex flex-col gap-6">
      <Puzzles />
      <Librarians />
      <WorldMap />
      <WeeklyBoss />
    </div>
  );
}
