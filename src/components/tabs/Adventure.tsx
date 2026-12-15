"use client";

import { useEffect, useState } from "react";
import { Check, Lock, MapPin } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { ITEMS, REGIONS, getRegionSafe } from "@/data/catalog";
import { GENRE_META } from "@/lib/genres";
import { josaRo } from "@/lib/josa";
import { conditionLabel, conditionRegion, conditionUnit, getProgress, townScene } from "@/lib/progress";
import type { RegionDefinition } from "@/lib/types";
import { CharacterArt, ItemArt, SceneArt, SpriteArt } from "@/components/art/Art";
import { LockedInfo, RARITY } from "./Wardrobe";

// ─────────────────────────────────────────────
// 🗺️ 모험 탭: RPG 세계 지도
//  - 지도 위 마을을 누르면 그 마을 정보가 열리고, [이동하기] 로 마을을 옮겨 다닙니다.
//  - 지금 머무는 마을에서 읽은 책만 그 마을의 아이템·퀘스트·보스에 셉니다.
// ─────────────────────────────────────────────

const byId = new Map(REGIONS.map((r) => [r.id, r]));

/** 세계 지도: 바다 위 섬들, 마을 사이의 점선 길, 메인·파트너 말이 마을 사이를 걸어감 */
function WorldMap({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const { profile, progress, region, partner, buddy } = useAppState();
  const open = new Set(progress.regionIds);
  const pos = region.mapPos;
  const roads = REGIONS.flatMap((r) => (r.links ?? []).map((to) => [r, byId.get(to)] as const)).filter((x): x is [RegionDefinition, RegionDefinition] => !!x[1]);

  return (
    <div className="ui-card relative aspect-[4/3] w-full overflow-hidden bg-[#8FD6FF]">
      {/* 바다 · 섬 · 길 (좌표 = 지도 % ) */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <pattern id="map-waves" width="14" height="10" patternUnits="userSpaceOnUse">
            <path d="M1 6 Q4 3 7 6 T13 6" fill="none" stroke="#BFE8FF" strokeWidth="0.8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#map-waves)" />
        {[
          "M6 58 Q8 44 22 46 Q34 42 42 54 Q50 64 44 80 Q34 92 18 88 Q4 82 6 58 Z",
          "M48 66 Q54 56 68 58 Q84 56 88 70 Q90 86 74 90 Q56 92 50 82 Q44 74 48 66 Z",
          "M40 22 Q44 10 58 12 Q72 10 74 24 Q74 36 60 38 Q44 38 40 22 Z",
          "M76 34 Q80 24 90 28 Q98 34 94 46 Q86 52 80 46 Q74 42 76 34 Z",
        ].map((d, i) => (
          <path key={i} d={d} fill={i === 2 ? "#E8E2FF" : i === 3 ? "#FFE3B8" : "#B8F2D8"} stroke="#5C3A21" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        ))}
        {roads.map(([a, b]) => {
          const on = open.has(a.id) && open.has(b.id);
          const mx = (a.mapPos.x + b.mapPos.x) / 2;
          const my = (a.mapPos.y + b.mapPos.y) / 2 - 8;
          return (
            <path
              key={`${a.id}-${b.id}`}
              d={`M${a.mapPos.x} ${a.mapPos.y} Q${mx} ${my} ${b.mapPos.x} ${b.mapPos.y}`}
              fill="none"
              stroke={on ? "#B9733F" : "#8A86A0"}
              strokeWidth="3"
              strokeDasharray="2 7"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              opacity={on ? 1 : 0.6}
            />
          );
        })}
      </svg>

      {/* 마을 */}
      {REGIONS.map((r) => {
        const isOpen = open.has(r.id);
        const here = r.id === region.id;
        const sel = r.id === selected;
        return (
          <button
            key={r.id}
            onClick={() => onSelect(r.id)}
            aria-pressed={sel}
            aria-label={`${r.name}${isOpen ? "" : " (잠김)"}`}
            className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5"
            style={{ left: `${r.mapPos.x}%`, top: `${r.mapPos.y}%` }}
          >
            <span
              className={`ui-btn relative flex h-11 w-11 items-center justify-center text-2xl sm:h-14 sm:w-14 sm:text-3xl ${isOpen ? (here ? "bg-[#FFF3A8]" : "bg-white") : "bg-[#EDE4DA] grayscale"} ${sel ? "anim-pop" : ""}`}
              style={sel ? { ["--ring" as string]: "#E8661C", outline: "3px solid #FFB347", outlineOffset: "2px" } : undefined}
            >
              <span className={isOpen ? "" : "opacity-50"}>{r.emoji}</span>
              {!isOpen && (
                <span className="ui-chip absolute -bottom-1 -right-1 bg-ink p-0.5 text-white">
                  <Lock size={10} />
                </span>
              )}
            </span>
            <span className={`ui-chip whitespace-nowrap px-1.5 text-[10px] font-bold ${isOpen ? "bg-white" : "bg-[#FFF1E2] text-ink/60"}`}>{r.name}</span>
          </button>
        );
      })}

      {/* 내 말: 메인 + 파트너 (마을을 옮기면 길을 따라 걸어감) */}
      <div
        className="pointer-events-none absolute z-20 flex -translate-x-1/2 items-end transition-[left,top] duration-1000 ease-in-out"
        style={{ left: `${pos.x}%`, top: `calc(${pos.y}% - 5.2rem)` }}
        aria-label={`${profile.name} 지금 위치: ${region.name}`}
      >
        <CharacterArt character={partner} equipped={profile.equipped} className="h-12 w-12 sm:h-14 sm:w-14" />
        {buddy && <CharacterArt character={buddy} equipped={{}} className="-ml-3 h-9 w-9 sm:h-10 sm:w-10" />}
      </div>

      <span className="ui-chip absolute left-2 top-2 z-10 bg-white px-2 py-0.5 text-[11px] font-bold">
        <MapPin size={11} className="inline" /> 지금 {region.name}
      </span>
    </div>
  );
}

function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-end justify-between gap-2">
        <h4 className="text-sm font-bold">{title}</h4>
        {sub && <span className="text-[11px] text-ink/70">{sub}</span>}
      </div>
      {children}
    </section>
  );
}

/** 이 마을에서만 얻는 아이템 */
function TownItems({ regionId }: { regionId: string }) {
  const { profile, progress } = useAppState();
  const items = ITEMS.filter((i) => conditionRegion(i.condition) === regionId);
  if (!items.length) return null;
  const owned = new Set(profile.ownedItemIds);
  return (
    <Section title="🎁 이 마을에서만 얻는 아이템" sub={`${items.filter((i) => owned.has(i.id)).length} / ${items.length}`}>
      <div className="grid grid-cols-3 gap-2.5">
        {items.map((item) => {
          const has = owned.has(item.id);
          const { current, target } = getProgress(item.condition, progress.ctx);
          const r = RARITY[item.rarity];
          return (
            <div key={item.id} className="ui-card flex flex-col p-1.5" style={{ background: has ? r.bg : "#FFFFFF" }}>
              <div className="relative flex aspect-square items-center justify-center bg-[#FFF1E2]/70 p-1">
                <ItemArt itemId={item.id} locked={!has} className="h-full w-full" />
                {has && (
                  <span className="ui-chip absolute right-0.5 top-0.5 bg-[#2FB872] p-0.5 text-white">
                    <Check size={10} strokeWidth={3} />
                  </span>
                )}
              </div>
              <span className={`mt-1 text-[11px] font-bold leading-tight ${has ? "" : "text-ink/65"}`}>{item.name}</span>
              {!has && (
                <span className="flex flex-col gap-0.5 text-[10px]">
                  <LockedInfo label={conditionLabel(item.condition)} current={current} target={target} unit={conditionUnit(item.condition)} />
                </span>
              )}
            </div>
          );
        })}
      </div>
    </Section>
  );
}

/** 📜 마을 퀘스트 */
function TownQuests({ regionId }: { regionId: string }) {
  const { progress } = useAppState();
  const town = progress.towns[regionId];
  if (!town?.quests.length) return null;
  const done = town.quests.filter((q) => q.complete).length;
  return (
    <Section title="📜 마을 퀘스트" sub={`완료 ${done} / ${town.quests.length}`}>
      <ul className="flex flex-col gap-2">
        {town.quests.map(({ quest: q, current, target, complete }) => {
          const reward = ITEMS.find((i) => i.condition.type === "QUEST" && i.condition.questId === q.id);
          return (
            <li key={q.id} className={`ui-card flex items-center gap-3 p-2.5 ${complete ? "bg-[#B8F2D8]" : "bg-white"}`}>
              <span className="text-2xl">{complete ? "✅" : q.emoji}</span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-[13px] font-bold">{q.name}</span>
                <span className="text-[11px] text-ink/70">
                  {q.description}
                  {q.goal.genre ? ` ${GENRE_META[q.goal.genre].emoji}` : ""}
                </span>
                {!complete && (
                  <span className="ui-chip h-2 bg-[#FFF1E2]">
                    <span className="ui-bar block h-full bg-[#FFD43B]" style={{ width: `${(current / target) * 100}%` }} />
                  </span>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="ui-chip bg-[#FFB3C8] px-1.5 text-[10px] font-bold">🍬 +{q.rewardCandies}</span>
                {reward && (
                  <span className="ui-chip h-8 w-8 bg-[#FFF3A8] p-0.5" title={reward.name}>
                    <ItemArt itemId={reward.id} locked={!complete} className="h-full w-full" />
                  </span>
                )}
                {!complete && (
                  <span className="text-[10px] text-ink/65">
                    {current}/{target}권
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/** 👾 마을 보스 */
function TownBoss({ regionId }: { regionId: string }) {
  const { progress, buddy } = useAppState();
  const town = progress.towns[regionId];
  const st = town?.boss;
  if (!st) return null;
  const { boss, appeared, damage, defeated } = st;
  const left = Math.max(0, boss.hp - damage);
  const reward = ITEMS.find((i) => i.condition.type === "TOWN_BOSS" && i.condition.regionId === regionId);
  const questsLeft = town.quests.filter((q) => !q.complete).length;
  const weak = boss.weakGenres.map((g) => `${GENRE_META[g].emoji}${GENRE_META[g].short}`).join(" · ");
  const buddyHit = buddy?.passive.damage
    ? `🤝 ${buddy.name}: ${buddy.passive.genres?.map((g) => GENRE_META[g].short).join("·") ?? "모든"} 책 데미지 +${buddy.passive.damage}`
    : null;

  return (
    <Section title="👾 마을 보스" sub={defeated ? "정화 완료!" : appeared ? `HP ${left} / ${boss.hp}` : "퀘스트를 끝내면 나타나요"}>
      <div className="ui-card flex flex-col gap-2.5 p-3" style={{ background: defeated ? "#D7C4FF" : appeared ? "#6B4F3A" : "#FFF1E2" }}>
        <div className="flex items-center gap-3">
          <div className={`h-24 w-24 shrink-0 ${appeared && !defeated ? "anim-float" : ""} ${appeared ? "" : "opacity-35 grayscale"}`}>
            <SpriteArt asset={defeated ? boss.purifiedArt : boss.art} className="h-full w-full" />
          </div>
          <div className={`flex min-w-0 flex-1 flex-col gap-1 ${appeared && !defeated ? "text-white" : ""}`}>
            <span className="font-bold">{defeated ? `✨ ${boss.name} 정화 완료!` : appeared ? boss.name : "??? 의 그림자"}</span>
            <span className="text-[11px] leading-snug opacity-80">
              {defeated ? "마을에 평화가 찾아왔어요! 고마워요, 꼬마 사서님." : appeared ? boss.description : `이 마을 퀘스트 ${questsLeft}개를 더 끝내면 보스가 나타나요.`}
            </span>
            {appeared && !defeated && (
              <>
                <span className="ui-chip mt-1 h-3 bg-[#5C3A21]" style={{ ["--ring" as string]: "#5C3A21" }}>
                  <span className="ui-bar block h-full bg-[#FF5A5F] transition-[width] duration-700" style={{ width: `${(left / boss.hp) * 100}%` }} />
                </span>
                <span className="text-[11px] opacity-85">이 마을에서 책 1권 = 데미지 1 · 약점 {weak} +1</span>
                {buddyHit && <span className="text-[11px] font-bold text-[#FFE66D]">{buddyHit}</span>}
              </>
            )}
          </div>
        </div>
        {reward && (
          <div className="ui-chip flex items-center gap-2 bg-[#FFF3A8] p-1.5">
            <span className="h-9 w-9 shrink-0">
              <ItemArt itemId={reward.id} locked={!defeated} className="h-full w-full" />
            </span>
            <span className="text-[11px] font-bold">{defeated ? `🎁 『${reward.name}』 획득!` : `정화하면 『${reward.name}』`}</span>
          </div>
        )}
      </div>
    </Section>
  );
}

/** 고른 마을의 정보: 장면 · 이동 · 아이템 · 퀘스트 · 보스 */
function TownPanel({ regionId }: { regionId: string }) {
  const { progress, region: here, stage, buddy, travelTo } = useAppState();
  const r = getRegionSafe(regionId);
  const isOpen = progress.regionIds.includes(r.id);
  const isHere = r.id === here.id;
  const scene = townScene(r, progress, stage);
  const { current, target } = getProgress(r.condition, progress.ctx);

  return (
    <div className="flex flex-col gap-4">
      <div className="ui-card flex flex-col overflow-hidden bg-white">
        <div className="relative h-28">
          {scene.sceneId ? (
            <SceneArt sceneId={scene.sceneId} level={isOpen ? scene.level : 0} />
          ) : (
            <div className="flex h-full items-center justify-center bg-[#EDE4DA] text-4xl opacity-60">{r.emoji}</div>
          )}
          {isOpen && scene.sceneId && <span className="ui-chip absolute right-1.5 top-1.5 bg-white px-1.5 text-[11px] font-bold">🌈 {scene.percent}%</span>}
        </div>
        <div className="flex flex-col gap-2 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold">
              {r.emoji} {r.name}
            </span>
            {isHere && (
              <span className="ui-chip bg-[#FFF3A8] px-2 text-[11px] font-bold">
                <MapPin size={11} className="inline" /> 지금 여기
              </span>
            )}
          </div>
          <span className="text-[12px] text-ink/70">{r.description}</span>
          {isOpen && !isHere && (
            <button onClick={() => travelTo(r.id)} className="ui-btn mt-1 bg-[#FFB347] py-2.5 text-sm font-bold">
              🚶 {josaRo(r.name)} 이동하기
            </button>
          )}
          {isHere && (
            <span className="text-[11px] leading-relaxed text-ink/70">
              📖 지금 기록하는 책은 <b>{r.name}</b>에서 읽은 책이 돼요.{" "}
              {buddy ? `🤝 파트너 ${buddy.name}의 '${buddy.passive.name}'(${buddy.passive.description})도 함께!` : "옷장에서 파트너를 고르면 패시브 보너스가 더해져요."}
            </span>
          )}
          {!isOpen && (
            <span className="flex flex-col gap-1">
              {r.resource === "none" ? (
                <span className="text-[12px] font-bold text-ink/60">🚧 아직 길을 만드는 중이에요. 곧 열려요!</span>
              ) : (
                <LockedInfo label={conditionLabel(r.condition)} current={current} target={target} unit={conditionUnit(r.condition)} />
              )}
            </span>
          )}
        </div>
      </div>

      {r.resource !== "none" && (
        <>
          <TownItems regionId={r.id} />
          <TownQuests regionId={r.id} />
          <TownBoss regionId={r.id} />
        </>
      )}
    </div>
  );
}

/** 🗺️ 모험 */
export function Adventure() {
  const { region, profile } = useAppState();
  const [selected, setSelected] = useState(region.id);
  // 마을을 옮기거나 프로필을 바꾸면 그 마을 정보를 보여줌
  useEffect(() => setSelected(region.id), [region.id, profile.childProfileId]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between">
        <h3 className="font-bold">🗺️ 세계 지도</h3>
        <span className="text-[11px] text-ink/70">마을을 눌러 정보를 보고 이동해요</span>
      </div>
      <WorldMap selected={selected} onSelect={setSelected} />
      <TownPanel regionId={selected} />
    </div>
  );
}
