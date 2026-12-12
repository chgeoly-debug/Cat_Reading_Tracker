"use client";

import { Check, Lock, UserPlus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useAppState } from "@/store/AppStateProvider";
import type { UserState } from "@/lib/types";
import { TribeBadge, profileEmoji } from "./TribeBadge";

/** 원터치 프로필 전환: [🐱 첫째] [🦉 둘째] [🛡️ 아빠] (부모 프로필은 PIN 필요) */
export function ProfileSwitcher({ open, onClose, onPick, onAdd }: { open: boolean; onClose: () => void; onPick: (p: UserState) => void; onAdd: () => void }) {
  const { profiles, profile, worldProgress, isParentUnlocked } = useAppState();
  return (
    <Modal open={open} onClose={onClose} label="누가 읽을까요?">
      <h2 className="mb-3 text-center text-lg font-bold">누가 읽을까요?</h2>
      <ul className="grid grid-cols-2 gap-3 p-1">
        {profiles.map((p) => {
          const on = p.childProfileId === profile.childProfileId;
          const locked = p.profileType === "parent" && !on && !isParentUnlocked();
          const candies = Math.max(0, worldProgress.profiles[p.childProfileId]?.starCandies ?? 0);
          return (
            <li key={p.childProfileId}>
              <button
                onClick={() => onPick(p)}
                className={`px-btn relative flex w-full flex-col items-center gap-1 px-2 py-3 ${on ? "bg-[#FFF1B3]" : "bg-white"}`}
                aria-pressed={on}
              >
                <span className="text-3xl">{profileEmoji(p)}</span>
                <span className="max-w-full truncate text-sm font-bold">{p.name}</span>
                {p.profileType === "parent" ? <span className="text-[10px] text-ink/60">부모 플레이어</span> : <TribeBadge tribe={p.selectedTribe} />}
                <span className="text-[10px] text-ink/60">🍬 {candies} · 📚 {worldProgress.profiles[p.childProfileId]?.stats.total ?? 0}권</span>
                {on && (
                  <span className="px-chip absolute right-1 top-1 bg-[#5FAE84] p-0.5 text-white">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
                {locked && <Lock size={13} className="absolute right-2 top-2 text-ink/50" aria-label="PIN 필요" />}
              </button>
            </li>
          );
        })}
        <li>
          <button onClick={onAdd} className="px-btn flex h-full min-h-[120px] w-full flex-col items-center justify-center gap-1 bg-[#F4EFE6] px-2 py-3 text-sm font-bold text-ink/70">
            <UserPlus size={26} />
            가족 추가
            <span className="text-[10px] font-normal">(부모님 PIN)</span>
          </button>
        </li>
      </ul>
    </Modal>
  );
}
