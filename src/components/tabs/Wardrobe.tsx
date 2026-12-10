"use client";

import { useState } from "react";
import { Check, Globe, Heart, Lock } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { CHARACTERS, ITEMS, SLOTS, getItemSafe } from "@/data/catalog";
import { GENRE_META } from "@/lib/genres";
import type { Slot } from "@/lib/types";
import { affinityLevel, conditionLabel, getProgress, nextStage } from "@/lib/unlock";
import { ItemPreview } from "@/components/cat/ItemPreview";
import { CharacterAvatar } from "@/components/cat/CharacterAvatar";
import { WorldStage } from "@/components/cat/WorldStage";

function useShake() {
  const [shake, setShake] = useState<string | null>(null);
  return {
    shake,
    trigger: (id: string) => {
      setShake(id);
      setTimeout(() => setShake(null), 450);
    },
  };
}

function LockedInfo({ label, current, target }: { label: string; current: number; target: number }) {
  return (
    <>
      <span className="flex items-center gap-1 text-xs font-bold text-rose-500">
        <Lock size={11} /> {label}
      </span>
      <span className="h-1.5 overflow-hidden rounded-full bg-slate-100">
        <span className="block h-full rounded-full bg-amber-400 transition-all" style={{ width: `${(current / target) * 100}%` }} />
      </span>
      <span className="text-[11px] text-slate-400">
        {current} / {target}권
      </span>
    </>
  );
}

/** 옷장 상단: 파트너 캐릭터 고르기 */
function PartnerPicker() {
  const { state, stats, partner, selectCharacter } = useAppState();
  const { shake, trigger } = useShake();
  return (
    <section>
      <h3 className="mb-2 text-sm font-bold text-slate-600">🤝 함께 읽을 파트너</h3>
      <div className="-mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
        {CHARACTERS.map((c) => {
          const open = state.unlockedCharacterIds.includes(c.id);
          const on = partner.id === c.id;
          const { current, target } = getProgress(c.condition, stats);
          const level = affinityLevel(state.characterAffinity[c.id] ?? 0);
          return (
            <button
              key={c.id}
              onClick={() => (open ? selectCharacter(c.id) : trigger(c.id))}
              aria-pressed={on}
              className={`relative flex w-36 shrink-0 flex-col overflow-hidden rounded-2xl border-2 bg-white text-left transition active:scale-[.97] ${
                on ? "shadow-md" : "border-slate-100"
              } ${shake === c.id ? "anim-shake" : ""}`}
              style={on ? { borderColor: c.accentColor } : undefined}
            >
              <div className="relative h-24 bg-gradient-to-b from-orange-50 to-amber-50">
                <CharacterAvatar character={c} equipped={open ? state.equipped : {}} className={`h-full w-full ${open ? "" : "opacity-40 grayscale"}`} />
                {!open && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="rounded-full bg-slate-700/80 p-2 text-white">
                      <Lock size={16} />
                    </span>
                  </span>
                )}
                {on && (
                  <span className="absolute right-1.5 top-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold text-white" style={{ background: c.accentColor }}>
                    함께하는 중
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1 p-2">
                <span className={`text-sm font-bold ${open ? "text-slate-700" : "text-slate-400"}`}>{c.name}</span>
                {c.specialtyGenre && (
                  <span className={`w-fit rounded-full border px-1.5 text-[10px] font-bold ${GENRE_META[c.specialtyGenre].chip}`}>
                    {GENRE_META[c.specialtyGenre].emoji} {GENRE_META[c.specialtyGenre].short} 특기
                  </span>
                )}
                {open ? (
                  <span className="flex items-center gap-0.5" aria-label={`친밀도 ${level}단계`}>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Heart key={i} size={11} className={i < level ? "fill-rose-400 text-rose-400" : "text-slate-200"} />
                    ))}
                  </span>
                ) : (
                  <LockedInfo label={conditionLabel(c.condition)} current={current} target={target} />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** 배경 탭 첫 카드: 세계관 '냥이 도서관' (배경 아이템을 벗으면 보임) */
function WorldCard() {
  const { state, stats, stage, toggleEquip } = useAppState();
  const worn = !getItemSafe(state.equipped.background);
  const ns = nextStage(stats);
  return (
    <button
      onClick={() => !worn && state.equipped.background && toggleEquip(state.equipped.background)}
      className={`relative col-span-2 flex overflow-hidden rounded-2xl border-2 bg-white text-left transition active:scale-[.99] sm:col-span-3 ${
        worn ? "border-orange-400 shadow-md shadow-orange-100" : "border-slate-100 hover:border-orange-200"
      }`}
    >
      <div className="relative h-24 w-40 shrink-0">
        <WorldStage unlockedStageIds={state.unlockedStageIds} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-3">
        <span className="flex items-center gap-1 text-[11px] font-bold text-indigo-500">
          <Globe size={12} /> 세계관 · 냥이 도서관
        </span>
        <span className="text-sm font-bold text-slate-700">{stage.name}</span>
        <span className="text-xs text-slate-400">{ns ? `책 ${ns.remaining}권 더 읽으면 '${ns.stage.name}'` : "도서관이 완전히 되살아났어요! ✨"}</span>
      </div>
      {worn && (
        <span className="absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-bold text-white">
          <Check size={12} strokeWidth={3} /> 보는 중
        </span>
      )}
    </button>
  );
}

export function Wardrobe() {
  const { state, stats, toggleEquip } = useAppState();
  const [slot, setSlot] = useState<Slot>("background");
  const { shake, trigger } = useShake();

  const owned = new Set(state.ownedItemIds);
  const items = ITEMS.filter((i) => i.slot === slot);

  return (
    <div className="flex flex-col gap-4">
      <PartnerPicker />

      <section className="flex flex-col gap-3">
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1">
          {SLOTS.map((s) => {
            const on = s.id === slot;
            return (
              <button
                key={s.id}
                onClick={() => setSlot(s.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-bold transition ${
                  on ? "bg-orange-500 text-white shadow" : "bg-white text-slate-500 hover:bg-orange-50"
                }`}
              >
                {s.emoji} {s.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs font-bold text-slate-400">
          모은 아이템 {state.ownedItemIds.length} / {ITEMS.length} · 눌러서 입고 벗을 수 있어요
        </p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {slot === "background" && <WorldCard />}
          {items.map((item) => {
            const has = owned.has(item.id);
            const worn = state.equipped[item.slot] === item.id;
            const { current, target } = getProgress(item.condition, stats);
            return (
              <button
                key={item.id}
                onClick={() => (has ? toggleEquip(item.id) : trigger(item.id))}
                className={`relative flex flex-col overflow-hidden rounded-2xl border-2 bg-white text-left transition active:scale-[.97] ${
                  worn ? "border-orange-400 shadow-md shadow-orange-100" : "border-slate-100 hover:border-orange-200"
                } ${shake === item.id ? "anim-shake" : ""}`}
              >
                <div className={`relative flex aspect-[4/3] items-center justify-center ${item.slot === "background" ? "" : "bg-gradient-to-b from-orange-50 to-amber-50 p-3"}`}>
                  <ItemPreview itemId={item.id} className={`h-full w-full ${has ? "" : "opacity-40 grayscale"}`} />
                  {!has && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="rounded-full bg-slate-700/80 p-2 text-white shadow">
                        <Lock size={18} />
                      </span>
                    </div>
                  )}
                  {worn && (
                    <span className="absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-bold text-white">
                      <Check size={12} strokeWidth={3} /> 착용 중
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1 p-2.5">
                  <span className={`text-sm font-bold ${has ? "text-slate-700" : "text-slate-400"}`}>{item.name}</span>
                  {has ? (
                    <span className="text-xs text-slate-400">{item.description}</span>
                  ) : (
                    <LockedInfo label={conditionLabel(item.condition)} current={current} target={target} />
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
