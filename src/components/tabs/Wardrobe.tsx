"use client";

import { useState } from "react";
import { Check, Heart, Lock } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { CHARACTERS, ITEMS, LIBRARY_SCENE_ID, SLOTS, getItemSafe, getTribeSafe } from "@/data/catalog";
import type { Rarity, Slot } from "@/lib/types";
import { affinityLevel, affinityProgress, conditionLabel, conditionUnit, getProgress } from "@/lib/progress";
import { CharacterArt, ItemArt, SceneArt } from "@/components/art/Art";

export const RARITY: Record<Rarity, { label: string; bg: string; ring: string }> = {
  common: { label: "", bg: "#FFFFFF", ring: "#2D2A3E" },
  rare: { label: "희귀", bg: "#BFE8FF", ring: "#3FA9F5" },
  legendary: { label: "전설", bg: "#FFF3A8", ring: "#E8661C" },
  special: { label: "주말 특별", bg: "#FFB3C8", ring: "#E0384A" },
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
      <span className="ui-chip mx-0.5 h-2 bg-[#F3F1F8]">
        <span className="ui-bar block h-full bg-[#FFD43B]" style={{ width: `${target ? (current / target) * 100 : 0}%` }} />
      </span>
      <span className="text-[10px] text-ink/65">
        {current} / {target}
        {unit}
      </span>
    </>
  );
}

/** 옷장 위: 함께 읽을 파트너 바꾸기 */
function PartnerPicker() {
  const { profile, partner, selectCharacter } = useAppState();
  const { shake, trigger } = useShake();
  // 열린 캐릭터 먼저, 잠긴 캐릭터는 이름을 가린 채 뒤에
  const list = [...CHARACTERS].sort((a, b) => Number(!profile.unlockedCharacterIds.includes(a.id)) - Number(!profile.unlockedCharacterIds.includes(b.id)));
  return (
    <section>
      <h3 className="mb-2 text-sm font-bold">🤝 함께 읽을 파트너</h3>
      <div className="no-scrollbar -mx-4 flex gap-3.5 overflow-x-auto px-5 pb-2 pt-1">
        {list.map((c) => {
          const open = profile.unlockedCharacterIds.includes(c.id);
          const on = partner.id === c.id;
          const xp = profile.characterAffinity[c.id] ?? 0;
          const level = affinityLevel(xp);
          const next = affinityProgress(xp);
          const tribe = getTribeSafe(c.tribe);
          return (
            <button
              key={c.id}
              onClick={() => (open ? selectCharacter(c.id) : trigger(c.id))}
              aria-pressed={on}
              className={`ui-btn relative flex w-32 shrink-0 flex-col text-left ${on ? "bg-[#FFF3A8]" : "bg-white"} ${shake === c.id ? "anim-shake" : ""}`}
            >
              <div className="relative h-24 bg-[#F3F1F8]">
                <CharacterArt character={c} equipped={open ? profile.equipped : {}} dim={!open} idle={on} className="h-full w-full" />
                {on && <span className="ui-chip absolute right-1 top-1 bg-[#2FB872] px-1 text-[10px] font-bold text-white">함께하는 중</span>}
              </div>
              <div className="flex flex-col gap-1 p-2">
                <span className="truncate text-[13px] font-bold">{open ? c.name : "???"}</span>
                <span className="text-[10px] text-ink/70">
                  {tribe.emoji} {tribe.name}
                </span>
                {open ? (
                  <>
                    <span className="flex items-center gap-0.5" aria-label={`친밀도 ${level}단계`}>
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Heart key={i} size={11} className={i < level ? "fill-[#FF5A5F] text-ink" : "text-ink/25"} />
                      ))}
                    </span>
                    <span className="text-[10px] text-ink/65">{next ? `XP ${next.have}/${next.need}` : "친밀도 최고!"}</span>
                  </>
                ) : (
                  <span className="text-[10px] font-bold text-[#E0384A]">
                    <Lock size={10} className="inline" /> {c.condition.type === "TRIBE" ? "도감에서 영입" : conditionLabel(c.condition)}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** 배경 탭 첫 카드: 세계관 '별빛 중앙 도서관' (배경 아이템을 벗으면 보임) */
function WorldCard() {
  const { profile, stage, toggleEquip } = useAppState();
  const worn = !getItemSafe(profile.equipped.background);
  return (
    <button
      onClick={() => !worn && profile.equipped.background && toggleEquip(profile.equipped.background)}
      className={`ui-btn relative col-span-2 flex text-left sm:col-span-3 ${worn ? "bg-[#FFF3A8]" : "bg-white"}`}
    >
      <div className="relative h-24 w-40 shrink-0">
        <SceneArt sceneId={LIBRARY_SCENE_ID} level={stage.coloredGroups} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-3">
        <span className="text-[11px] font-bold text-[#3B4BA8]">🌍 세계관 · 별빛 중앙 도서관</span>
        <span className="text-sm font-bold">
          {stage.name} ({stage.percent}%)
        </span>
        <span className="text-[11px] text-ink/70">{stage.description}</span>
      </div>
      {worn && (
        <span className="ui-chip absolute right-1.5 top-1.5 flex items-center gap-0.5 bg-[#FFB347] px-1.5 text-[10px] font-bold">
          <Check size={11} strokeWidth={3} /> 보는 중
        </span>
      )}
    </button>
  );
}

/** 👕 옷장: 파트너 전환 + 배경·모자·얼굴·의상·소품 스티커 코디 */
export function Wardrobe() {
  const { profile, progress, toggleEquip } = useAppState();
  const [slot, setSlot] = useState<Slot>("hat");
  const { shake, trigger } = useShake();

  const owned = new Set(profile.ownedItemIds);
  const items = ITEMS.filter((i) => i.slot === slot);

  return (
    <div className="flex flex-col gap-4">
      <PartnerPicker />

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
                <div className={`relative flex aspect-[4/3] items-center justify-center ${item.slot === "background" ? "" : "bg-[#F3F1F8]/70 p-2"}`}>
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
