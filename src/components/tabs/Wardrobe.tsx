"use client";

import { useState } from "react";
import { Check, Lock } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { ITEMS, SLOTS } from "@/lib/items";
import type { Slot } from "@/lib/types";
import { conditionLabel, getProgress } from "@/lib/unlock";
import { ItemPreview } from "@/components/cat/ItemPreview";

export function Wardrobe() {
  const { state, stats, toggleEquip } = useAppState();
  const [slot, setSlot] = useState<Slot>("background");
  const [shake, setShake] = useState<string | null>(null);

  const owned = new Set(state.ownedItemIds);
  const items = ITEMS.filter((i) => i.slot === slot);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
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
      </div>
      <p className="text-xs font-bold text-slate-400">
        모은 아이템 {state.ownedItemIds.length} / {ITEMS.length} · 눌러서 입고 벗을 수 있어요
      </p>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item) => {
          const has = owned.has(item.id);
          const worn = state.equipped[item.slot] === item.id;
          const { current, target } = getProgress(item.condition, stats);
          return (
            <button
              key={item.id}
              onClick={() => {
                if (has) toggleEquip(item.id);
                else {
                  setShake(item.id);
                  setTimeout(() => setShake(null), 450);
                }
              }}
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
                  <>
                    <span className="flex items-center gap-1 text-xs font-bold text-rose-500">
                      <Lock size={11} /> {conditionLabel(item.condition)}
                    </span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <span className="block h-full rounded-full bg-amber-400 transition-all" style={{ width: `${(current / target) * 100}%` }} />
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {current} / {target}권
                    </span>
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
