"use client";

import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ItemPreview } from "@/components/cat/ItemPreview";
import { CharacterAvatar } from "@/components/cat/CharacterAvatar";
import { WorldStage } from "@/components/cat/WorldStage";
import { useAppState, type Unlock } from "@/store/AppStateProvider";
import { STAGES, getCharacterSafe, getItemSafe, getStageSafe, isKnownCharacter, isKnownStage } from "@/data/catalog";
import { conditionLabel } from "@/lib/unlock";

const CONFETTI = ["#F56565", "#F6AD55", "#F6E05E", "#68D391", "#63B3ED", "#B794F4", "#F687B3"];
const KIND_LABEL: Record<Unlock["kind"], string> = { item: "새 아이템", character: "새 친구", stage: "도서관 복원" };

function UnlockCard({ u }: { u: Unlock }) {
  let preview: ReactNode = null;
  let name = "";
  let sub = "";
  if (u.kind === "item") {
    const item = getItemSafe(u.id);
    if (!item) return null;
    preview = <ItemPreview itemId={item.id} className="h-full w-full" />;
    name = item.name;
    sub = `🔓 ${conditionLabel(item.condition)}`;
  } else if (u.kind === "character") {
    if (!isKnownCharacter(u.id)) return null;
    const c = getCharacterSafe(u.id);
    preview = <CharacterAvatar character={c} equipped={{}} happy className="h-full w-full" />;
    name = c.name;
    sub = c.description;
  } else {
    if (!isKnownStage(u.id)) return null;
    const s = getStageSafe(u.id);
    const upTo = STAGES.slice(0, STAGES.indexOf(s) + 1).map((x) => x.id);
    preview = <WorldStage unlockedStageIds={upTo} />;
    name = s.name;
    sub = s.description;
  }
  return (
    <li className="flex flex-col items-center gap-1 rounded-2xl border-2 border-amber-200 bg-amber-50 p-2">
      <span className="self-start rounded-full bg-amber-400 px-2 text-[10px] font-bold text-white">{KIND_LABEL[u.kind]}</span>
      <div className="relative h-20 w-full overflow-hidden rounded-xl bg-white">{preview}</div>
      <span className="text-sm font-bold text-slate-700">{name}</span>
      <span className="text-center text-[11px] leading-snug text-amber-700">{sub}</span>
    </li>
  );
}

/** 해금 축하 팝업 (아이템 · 캐릭터 · 세계관 단계) */
export function CelebrationModal() {
  const { celebration, dismissCelebration, equipMany, selectCharacter } = useAppState();
  const open = celebration.length > 0;
  const itemIds = celebration.filter((u) => u.kind === "item").map((u) => u.id);
  const newFriend = celebration.filter((u) => u.kind === "character" && isKnownCharacter(u.id)).at(-1);
  const onlyStage = celebration.every((u) => u.kind === "stage");

  return (
    <Modal open={open} onClose={dismissCelebration} label="새로운 선물" z="z-[60]" className="max-h-[90dvh] overflow-y-auto">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 24 }).map((_, i) => (
          <span
            key={i}
            className="anim-confetti absolute top-0 block h-2.5 w-1.5 rounded-sm"
            style={{ left: `${(i * 37) % 100}%`, background: CONFETTI[i % CONFETTI.length], animationDelay: `${(i % 8) * 120}ms` }}
          />
        ))}
      </div>

      <div className="relative flex flex-col items-center gap-3 text-center">
        <div className="anim-wiggle text-5xl">🎉</div>
        <h2 className="flex items-center gap-1 text-xl font-bold text-orange-600">
          <Sparkles size={20} /> {onlyStage ? "도서관이 다시 빛나요!" : "새로운 선물이 도착했어요!"}
        </h2>
        <p className="text-sm text-slate-500">책을 열심히 읽은 선물이에요</p>

        <ul className={`grid w-full gap-2 ${celebration.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
          {celebration.map((u) => (
            <UnlockCard key={`${u.kind}:${u.id}`} u={u} />
          ))}
        </ul>

        <div className="mt-1 grid w-full grid-cols-2 gap-2">
          <button onClick={dismissCelebration} className="rounded-2xl bg-slate-100 py-2.5 font-bold text-slate-600">
            {itemIds.length || newFriend ? "나중에" : "닫기"}
          </button>
          <button
            onClick={() => {
              if (itemIds.length) equipMany(itemIds);
              if (newFriend) selectCharacter(newFriend.id);
              dismissCelebration();
            }}
            className="rounded-2xl bg-orange-500 py-2.5 font-bold text-white shadow-lg shadow-orange-200"
          >
            {newFriend ? "같이 놀기" : itemIds.length ? "바로 입어보기" : "멋져요!"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
