"use client";

import { useState } from "react";
import { Check, Heart, Lock } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { CHARACTERS, ITEMS, LIBRARY_SCENE_ID, SLOTS, getItemSafe, getTribeSafe } from "@/data/catalog";
import type { Rarity, Slot } from "@/lib/types";
import { affinityLevel, affinityProgress, conditionLabel, conditionUnit, getProgress, townScene } from "@/lib/progress";
import { CharacterArt, ItemArt, SceneArt } from "@/components/art/Art";
import { PlayCorner } from "@/components/minigame/PlayCorner";

export const RARITY: Record<Rarity, { label: string; bg: string; ring: string }> = {
  common: { label: "", bg: "#FFFFFF", ring: "#FED7AA" },
  rare: { label: "희귀", bg: "#EBF8FF", ring: "#90CDF4" },
  legendary: { label: "전설", bg: "#FEFCBF", ring: "#F6AD55" },
  special: { label: "주말 특별", bg: "#FFF5F7", ring: "#F687B3" },
};

function useShake() {
  const [shake, setShake] = useState<string | null>(null);
  return {
    shake,
    trigger: (id: string) => {
      setShake(id);
      setTimeout(() => setShake(null), 400);
    },
  };
}

export function LockedInfo({ label, current, target, unit = "권" }: { label: string; current: number; target: number; unit?: string }) {
  return (
    <>
      <span className="flex items-center gap-1 text-[11px] font-bold text-[#E0384A]">
        <Lock size={11} /> {label}
      </span>
      <span className="ui-chip mx-0.5 h-2 bg-[#FFF1E2]">
        <span className="ui-bar block h-full bg-[#FFD43B]" style={{ width: `${target ? (current / target) * 100 : 0}%` }} />
      </span>
      <span className="text-[10px] text-ink/65">
        {current} / {target}
        {unit}
      </span>
    </>
  );
}

/** 옷장 위: 메인 캐릭터와 파트너 캐릭터(최대 1명) 고르기 */
function PartnerPicker() {
  const { profile, partner, buddy, selectCharacter, selectBuddy } = useAppState();
  const [mode, setMode] = useState<"main" | "buddy">("main");
  const { shake, trigger } = useShake();
  // 열린 캐릭터 먼저, 잠긴 캐릭터는 이름을 가린 채 뒤에
  const list = [...CHARACTERS].sort((a, b) => Number(!profile.unlockedCharacterIds.includes(a.id)) - Number(!profile.unlockedCharacterIds.includes(b.id)));
  const mainTribe = getTribeSafe(partner.tribe);

  function pick(id: string, open: boolean) {
    if (!open) return trigger(id);
    if (mode === "main") selectCharacter(id);
    else if (id === partner.id) trigger(id); // 메인은 파트너가 될 수 없음
    else selectBuddy(buddy?.id === id ? null : id);
  }

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold">🤝 함께 읽을 캐릭터</h3>
        <div className="flex gap-1.5" role="tablist">
          {(
            [
              ["main", "⭐ 메인"],
              ["buddy", "🤝 파트너"],
            ] as const
          ).map(([m, label]) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`ui-btn px-2.5 py-1 text-xs font-bold ${mode === m ? "bg-[#FFB347]" : "bg-white text-ink/70"}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 지금 함께하는 두 캐릭터와 보너스 요약 */}
      <div className="ui-card grid grid-cols-2 gap-2 bg-[#FFF8EC] p-2 text-[11px] leading-snug">
        <div className="flex flex-col gap-0.5">
          <span className="font-bold">⭐ 메인 · {partner.name}</span>
          <span className="text-ink/70">
            {mainTribe.emoji} {mainTribe.perk}
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="font-bold">🤝 파트너 · {buddy ? buddy.name : "없음"}</span>
          <span className="text-ink/70">{buddy ? `'${buddy.passive.name}' ${buddy.passive.description} · 친밀도 +1` : "파트너를 고르면 패시브 보너스가 더해져요"}</span>
        </div>
      </div>

      <div className="no-scrollbar -mx-4 flex gap-3.5 overflow-x-auto px-5 pb-2 pt-1">
        {mode === "buddy" && (
          <button onClick={() => selectBuddy(null)} aria-pressed={!buddy} className={`ui-btn flex w-24 shrink-0 flex-col items-center justify-center gap-1 p-2 text-center ${!buddy ? "bg-[#FFF3A8]" : "bg-white"}`}>
            <span className="text-3xl">🙅</span>
            <span className="text-[12px] font-bold">혼자 읽기</span>
            <span className="text-[10px] text-ink/65">파트너 없음</span>
          </button>
        )}
        {list.map((c) => {
          const open = profile.unlockedCharacterIds.includes(c.id);
          const isMain = partner.id === c.id;
          const isBuddy = buddy?.id === c.id;
          const on = mode === "main" ? isMain : isBuddy;
          const xp = profile.characterAffinity[c.id] ?? 0;
          const level = affinityLevel(xp);
          const next = affinityProgress(xp);
          const tribe = getTribeSafe(c.tribe);
          const disabled = mode === "buddy" && isMain;
          return (
            <button
              key={c.id}
              onClick={() => pick(c.id, open)}
              aria-pressed={on}
              className={`ui-btn relative flex w-32 shrink-0 flex-col text-left ${on ? "bg-[#FFF3A8]" : "bg-white"} ${disabled ? "opacity-60" : ""} ${shake === c.id ? "anim-shake" : ""}`}
            >
              <div className="relative h-24 bg-[#FFF1E2]">
                <CharacterArt character={c} equipped={open && isMain ? profile.equipped : {}} dim={!open} idle={isMain || isBuddy} className="h-full w-full" />
                {isMain && <span className="ui-chip absolute right-1 top-1 bg-[#E8661C] px-1 text-[10px] font-bold text-white">⭐ 메인</span>}
                {isBuddy && <span className="ui-chip absolute right-1 top-1 bg-[#2FB872] px-1 text-[10px] font-bold text-white">🤝 파트너</span>}
              </div>
              <div className="flex flex-col gap-1 p-2">
                <span className="truncate text-[13px] font-bold">{open ? c.name : "???"}</span>
                <span className="text-[10px] text-ink/70">
                  {tribe.emoji} {tribe.name}
                </span>
                {open ? (
                  mode === "buddy" ? (
                    <span className="text-[10px] leading-snug text-orange-600">
                      <b>{c.passive.name}</b> · {c.passive.description}
                    </span>
                  ) : (
                    <>
                      <span className="flex items-center gap-0.5" aria-label={`친밀도 ${level}단계`}>
                        {[0, 1, 2, 3, 4].map((i) => (
                          <Heart key={i} size={11} className={i < level ? "fill-[#FF5A5F] text-ink" : "text-ink/25"} />
                        ))}
                      </span>
                      <span className="text-[10px] text-ink/65">{next ? `XP ${next.have}/${next.need}` : "친밀도 최고!"}</span>
                    </>
                  )
                ) : (
                  <span className="text-[10px] font-bold text-[#E0384A]">
                    <Lock size={10} className="inline" /> {c.condition.type === "TRIBE" ? "도감에서 영입" : conditionLabel(c.condition)}
                  </span>
                )}
                {disabled && open && <span className="text-[10px] text-ink/60">지금 메인이에요</span>}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** 배경 탭 첫 카드: 지금 머무는 마을 (배경 아이템을 벗으면 보임) */
function WorldCard() {
  const { profile, progress, region, stage, toggleEquip } = useAppState();
  const worn = !getItemSafe(profile.equipped.background);
  const scene = townScene(region, progress, stage);
  return (
    <button
      onClick={() => !worn && profile.equipped.background && toggleEquip(profile.equipped.background)}
      className={`ui-btn relative col-span-2 flex text-left sm:col-span-3 ${worn ? "bg-[#FFF3A8]" : "bg-white"}`}
    >
      <div className="relative h-24 w-40 shrink-0">
        <SceneArt sceneId={scene.sceneId ?? LIBRARY_SCENE_ID} level={scene.level} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-3">
        <span className="text-[11px] font-bold text-orange-600">📍 지금 머무는 마을</span>
        <span className="text-sm font-bold">
          {region.emoji} {region.resource === "library" ? `${stage.name} (${stage.percent}%)` : `${region.name} (${scene.percent}%)`}
        </span>
        <span className="text-[11px] text-ink/70">{region.resource === "library" ? stage.description : region.description}</span>
      </div>
      {worn && (
        <span className="ui-chip absolute right-1.5 top-1.5 flex items-center gap-0.5 bg-[#FFB347] px-1.5 text-[10px] font-bold">
          <Check size={11} strokeWidth={3} /> 보는 중
        </span>
      )}
    </button>
  );
}

/** 👕 옷장: 메인·파트너 고르기 + 배경·모자·얼굴·의상·소품 스티커 코디 */
export function Wardrobe() {
  const { profile, progress, toggleEquip } = useAppState();
  const [slot, setSlot] = useState<Slot>("hat");
  const { shake, trigger } = useShake();

  const owned = new Set(profile.ownedItemIds);
  const items = ITEMS.filter((i) => i.slot === slot);

  return (
    <div className="flex flex-col gap-4">
      <PartnerPicker />
      <PlayCorner />

      <section className="flex flex-col gap-3">
        <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-5 py-1">
          {SLOTS.map((s) => (
            <button key={s.id} onClick={() => setSlot(s.id)} className={`ui-btn shrink-0 px-3 py-1.5 text-sm font-bold ${s.id === slot ? "bg-[#FFB347]" : "bg-white text-ink/70"}`}>
              {s.emoji} {s.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-ink/65">
          모은 아이템 {profile.ownedItemIds.length} / {ITEMS.length} · 눌러서 입고 벗을 수 있어요
        </p>

        <div className="grid grid-cols-2 gap-3.5 px-1 sm:grid-cols-3">
          {slot === "background" && <WorldCard />}
          {items.map((item) => {
            const has = owned.has(item.id);
            const worn = profile.equipped[item.slot] === item.id;
            const { current, target } = getProgress(item.condition, progress.ctx);
            const r = RARITY[item.rarity];
            return (
              <button
                key={item.id}
                onClick={() => (has ? toggleEquip(item.id) : trigger(item.id))}
                className={`ui-btn relative flex flex-col text-left ${shake === item.id ? "anim-shake" : ""}`}
                style={{ background: worn ? "#FFF3A8" : has ? r.bg : "#FFFFFF", ["--ring" as string]: r.ring }}
              >
                <div className={`relative flex aspect-[4/3] items-center justify-center ${item.slot === "background" ? "" : "bg-[#FFF1E2]/70 p-2"}`}>
                  <ItemArt itemId={item.id} locked={!has} className="h-full w-full" />
                  {!has && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="ui-chip bg-ink p-1.5 text-white">
                        <Lock size={15} />
                      </span>
                    </span>
                  )}
                  {worn && (
                    <span className="ui-chip absolute right-1 top-1 flex items-center gap-0.5 bg-[#FFB347] px-1 text-[10px] font-bold">
                      <Check size={11} strokeWidth={3} /> 착용
                    </span>
                  )}
                  {r.label && <span className="ui-chip absolute left-1 top-1 px-1 text-[10px] font-bold" style={{ background: r.bg }}>{r.label}</span>}
                </div>
                <div className="flex flex-col gap-1 p-2">
                  <span className={`text-[13px] font-bold ${has ? "" : "text-ink/65"}`}>{item.name}</span>
                  {has ? (
                    <span className="text-[11px] text-ink/70">{item.description}</span>
                  ) : (
                    <LockedInfo label={conditionLabel(item.condition)} current={current} target={target} unit={conditionUnit(item.condition)} />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
