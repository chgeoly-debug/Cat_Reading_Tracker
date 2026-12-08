"use client";

import { Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ItemPreview } from "@/components/cat/ItemPreview";
import { useAppState } from "@/store/AppStateProvider";
import { ITEM_MAP } from "@/lib/items";
import { conditionLabel } from "@/lib/unlock";

const CONFETTI = ["#F56565", "#F6AD55", "#F6E05E", "#68D391", "#63B3ED", "#B794F4", "#F687B3"];

/** 아이템 해금 축하 팝업 */
export function CelebrationModal() {
  const { celebration, dismissCelebration, equipMany } = useAppState();
  const open = celebration.length > 0;
  const items = celebration.map((id) => ITEM_MAP[id]).filter(Boolean);

  return (
    <Modal open={open} onClose={dismissCelebration} label="새 아이템 해금" z="z-[60]" className="overflow-hidden">
      {/* 색종이 */}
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
          <Sparkles size={20} /> 새 아이템을 얻었어요!
        </h2>
        <p className="text-sm text-slate-500">책을 열심히 읽은 선물이에요</p>

        <ul className={`grid w-full gap-2 ${items.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
          {items.map((item) => (
            <li key={item.id} className="flex flex-col items-center gap-1 rounded-2xl border-2 border-amber-200 bg-amber-50 p-2">
              <div className="h-20 w-full overflow-hidden rounded-xl bg-white">
                <ItemPreview itemId={item.id} className="h-full w-full" />
              </div>
              <span className="text-sm font-bold text-slate-700">{item.name}</span>
              <span className="text-[11px] text-amber-700">🔓 {conditionLabel(item.condition)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-1 grid w-full grid-cols-2 gap-2">
          <button onClick={dismissCelebration} className="rounded-2xl bg-slate-100 py-2.5 font-bold text-slate-600">
            나중에
          </button>
          <button
            onClick={() => {
              equipMany(celebration);
              dismissCelebration();
            }}
            className="rounded-2xl bg-orange-500 py-2.5 font-bold text-white shadow-lg shadow-orange-200"
          >
            바로 입어보기
          </button>
        </div>
      </div>
    </Modal>
  );
}
