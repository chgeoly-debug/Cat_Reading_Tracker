"use client";

import type { ReactNode } from "react";
import { Modal } from "@/components/ui/Modal";
import { PixelCharacter, PixelItem, PixelScene } from "@/components/pixel/PixelArt";
import { useAppState, type Unlock } from "@/store/AppStateProvider";
import { LIBRARY_SCENE_ID, REGIONS, STAGES, getCharacterSafe, getItemSafe, getStageSafe, isKnownCharacter, isKnownStage } from "@/data/catalog";
import { conditionLabel } from "@/lib/progress";
import { josa } from "@/lib/josa";
import { RARITY } from "@/components/tabs/Wardrobe";

const CONFETTI = ["#E05A4F", "#F28C38", "#F9D56E", "#5FAE84", "#4FA3D1", "#9C7BD0", "#F7A1C4"];
const KIND_LABEL: Record<Unlock["kind"], string> = {
  item: "새 아이템",
  character: "새 동물 사서",
  stage: "도서관 복원",
  recruit: "영입 가능",
  map: "세계 지도",
  region: "마을 복원",
  pieces: "퍼즐 조각",
  gift: "선물 도착",
};

function UnlockCard({ u }: { u: Unlock }) {
  let preview: ReactNode = null;
  let name = "";
  let sub = "";
  switch (u.kind) {
    case "item": {
      const item = getItemSafe(u.id);
      if (!item) return null;
      preview = <PixelItem itemId={item.id} className="h-full w-full" />;
      name = `${RARITY[item.rarity].label ? `[${RARITY[item.rarity].label}] ` : ""}${item.name}`;
      sub = `🔓 ${conditionLabel(item.condition)}`;
      break;
    }
    case "character": {
      if (!isKnownCharacter(u.id)) return null;
      const c = getCharacterSafe(u.id);
      preview = <PixelCharacter character={c} equipped={{}} happy className="h-full w-full" />;
      name = c.name;
      sub = c.description;
      break;
    }
    case "stage": {
      if (!isKnownStage(u.id)) return null;
      const s = getStageSafe(u.id);
      preview = <PixelScene sceneId={LIBRARY_SCENE_ID} level={s.coloredGroups} />;
      name = `${s.name} ${s.percent}%`;
      sub = s.description;
      break;
    }
    case "region": {
      const r = REGIONS.find((x) => x.id === u.id);
      if (!r?.sceneId) return null;
      preview = <PixelScene sceneId={r.sceneId} level={u.amount ?? 1} />;
      name = `${r.name} ${(u.amount ?? 0) * 25}%`;
      sub = "먹물로 마을에 색이 돌아왔어요!";
      break;
    }
    case "recruit":
      preview = <span className="text-4xl">🐾</span>;
      name = "동물 사서 영입!";
      sub = "🧩 도감에서 함께할 종족을 골라요";
      break;
    case "map":
      preview = <span className="text-4xl">🗺️</span>;
      name = "세계 지도가 열렸어요!";
      sub = "먹물 마을이 색을 기다리고 있어요";
      break;
    case "pieces":
      preview = <span className="text-4xl">🧩</span>;
      name = `퍼즐 조각 +${u.amount ?? 1}`;
      sub = "비밀 책장 퍼즐이 맞춰지고 있어요";
      break;
    case "gift":
      preview = <span className="text-4xl">🎁</span>;
      name = `별사탕 ${u.amount ?? 0}개`;
      sub = `${josa(u.from ?? "부모님", "이", "가")} 보낸 선물이에요!`;
      break;
  }
  return (
    <li className="px-box flex flex-col items-center gap-1 bg-[#FFF1B3] p-2">
      <span className="px-chip self-start bg-[#F7A65A] px-1.5 text-[10px] font-bold">{KIND_LABEL[u.kind]}</span>
      <div className="relative flex h-20 w-full items-center justify-center overflow-hidden bg-white">{preview}</div>
      <span className="text-center text-[13px] font-bold">{name}</span>
      <span className="text-center text-[10px] leading-snug text-ink/70">{sub}</span>
    </li>
  );
}

/** 해금 축하 팝업 (지금 플레이 중인 프로필 것만) */
export function CelebrationModal({ onGoCollection }: { onGoCollection: () => void }) {
  const { celebration, dismissCelebration, equipMany, selectCharacter } = useAppState();
  // 같은 종류 조각은 하나로 합쳐 보여줌
  const list = celebration.reduce<Unlock[]>((acc, u) => {
    const same = u.kind === "pieces" ? acc.find((x) => x.kind === "pieces") : undefined;
    if (same) same.amount = (same.amount ?? 0) + (u.amount ?? 0);
    else acc.push({ ...u });
    return acc;
  }, []);
  const open = list.length > 0;
  const itemIds = list.filter((u) => u.kind === "item").map((u) => u.id);
  const newFriend = list.filter((u) => u.kind === "character" && isKnownCharacter(u.id)).at(-1);
  const toCollection = list.some((u) => u.kind === "recruit" || u.kind === "map");
  const onlyStage = list.every((u) => u.kind === "stage" || u.kind === "region");

  return (
    <Modal open={open} onClose={dismissCelebration} label="새로운 선물" z="z-[60]" className="max-h-[90dvh] overflow-y-auto">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 24 }).map((_, i) => (
          <span
            key={i}
            className="anim-confetti absolute top-0 block h-2 w-2"
            style={{ left: `${(i * 37) % 100}%`, background: CONFETTI[i % CONFETTI.length], animationDelay: `${(i % 8) * 120}ms` }}
          />
        ))}
      </div>

      <div className="relative flex flex-col items-center gap-3 text-center">
        <div className="anim-wiggle text-5xl">{onlyStage ? "🌈" : "🎉"}</div>
        <h2 className="text-lg font-bold text-[#D9682B]">{onlyStage ? "잃어버린 색깔이 돌아왔어요!" : "새로운 선물이 도착했어요!"}</h2>
        <ul className={`grid w-full gap-3 p-1 ${list.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
          {list.map((u) => (
            <UnlockCard key={`${u.kind}:${u.id}`} u={u} />
          ))}
        </ul>
        <div className="mt-1 grid w-full grid-cols-2 gap-3 px-1">
          <button onClick={dismissCelebration} className="px-btn bg-white py-2.5 text-sm font-bold">
            {itemIds.length || newFriend || toCollection ? "나중에" : "닫기"}
          </button>
          <button
            onClick={() => {
              if (itemIds.length) equipMany(itemIds);
              if (newFriend) selectCharacter(newFriend.id);
              dismissCelebration();
              if (toCollection && !itemIds.length && !newFriend) onGoCollection();
            }}
            className="px-btn bg-[#F7A65A] py-2.5 text-sm font-bold"
          >
            {newFriend ? "같이 놀기" : itemIds.length ? "바로 입어보기" : toCollection ? "🧩 도감 보기" : "멋져요!"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
