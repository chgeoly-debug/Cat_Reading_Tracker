"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { CharacterArt } from "@/components/art/Art";
import { TRIBES, getCharacterSafe } from "@/data/catalog";
import { conditionLabel } from "@/lib/progress";
import type { ProfileType, TribeId } from "@/lib/types";

/**
 * 종족 선택 온보딩 (처음 실행 · 가족 추가)
 *  1) 이름 (가족 추가면 아이/부모 선택도)
 *  2) 종족 카드를 옆으로 넘겨 고르기. 정령족은 히든(12권)이라 잠겨 있음
 */
export function Onboarding({
  open,
  mode,
  defaultName,
  onDone,
  onCancel,
  onRestore,
}: {
  open: boolean;
  /** setup = 지금 프로필 처음 설정 (닫을 수 없음), add = 가족 추가 */
  mode: "setup" | "add";
  defaultName: string;
  onDone: (v: { name: string; type: ProfileType; tribe: TribeId }) => void;
  onCancel?: () => void;
  /** 이미 쓰던 기록 불러오기 (부모 모드의 클라우드·백업) */
  onRestore?: () => void;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState(defaultName);
  const [type, setType] = useState<ProfileType>("child");
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setStep(1);
      setName(defaultName);
      setType("child");
      setIndex(0);
    }
  }, [open, defaultName]);

  const tribe = TRIBES[index];
  const locked = !!tribe.hidden;

  function go(i: number) {
    const n = Math.max(0, Math.min(TRIBES.length - 1, i));
    setIndex(n);
    const el = track.current?.children[n] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }

  function onScroll() {
    const el = track.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) setIndex(Math.max(0, Math.min(TRIBES.length - 1, i)));
  }

  return (
    <Modal open={open} onClose={() => onCancel?.()} dismissable={mode === "add"} label="종족 고르기" z="z-[55]" className="max-h-[92dvh] overflow-y-auto">
      {step === 1 ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) setStep(2);
          }}
          className="flex flex-col gap-4"
        >
          <div className="text-center">
            <p className="text-xs text-ink/70">《냥이 책방: 잃어버린 색깔을 찾아서》</p>
            <h2 className="mt-1 text-lg font-bold">{mode === "setup" ? "어서 와! 너의 이름은?" : "새 가족을 맞이해요"}</h2>
            {mode === "setup" && (
              <p className="mt-2 text-xs leading-relaxed text-ink/70">
                먼지 뭉치 몬스터가 별빛 중앙 도서관의 색을 모두 먹어 버렸어.
                <br />책을 읽어 잃어버린 색깔을 함께 찾아 줘!
              </p>
            )}
          </div>
          {mode === "add" && (
            <div className="grid grid-cols-2 gap-3 px-1">
              {(["child", "parent"] as const).map((t) => (
                <button type="button" key={t} onClick={() => setType(t)} className={`ui-btn py-2 text-sm font-bold ${type === t ? "bg-[#FFF3A8]" : "bg-white"}`}>
                  {t === "child" ? "🧒 아이" : "🛡️ 부모 플레이어"}
                </button>
              ))}
            </div>
          )}
          {type === "parent" && <p className="text-[11px] leading-relaxed text-ink/70">부모 플레이어의 책은 기록하면 바로 승인되고, 보상은 하루 1권만 받아요. 모은 별사탕은 아이에게 선물할 수 있어요.</p>}
          <label className="flex flex-col gap-1.5 px-1">
            <span className="text-sm font-bold">이름 (예: 첫째, 둘째, 아빠)</span>
            <input value={name} onChange={(e) => setName(e.target.value.slice(0, 12))} maxLength={12} className="ui-card bg-white px-3 py-2.5 outline-none" autoFocus />
          </label>
          <button type="submit" disabled={!name.trim()} className="ui-btn bg-[#FFB347] py-3 font-bold">
            다음: 종족 고르기 →
          </button>
          {mode === "setup" && onRestore && (
            <button type="button" onClick={onRestore} className="text-xs text-ink/70 underline underline-offset-4">
              이미 쓰던 기록이 있어요 (클라우드 · 백업 불러오기)
            </button>
          )}
        </form>
      ) : (
        <div className="flex flex-col gap-3">
          <h2 className="text-center text-lg font-bold">{name}의 종족을 골라 줘!</h2>
          <div className="relative">
            <div ref={track} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
              {TRIBES.map((t) => {
                const leader = getCharacterSafe(t.leaderId);
                return (
                  <div key={t.id} className="w-full shrink-0 snap-center px-2 py-2">
                    <div className="ui-card flex flex-col items-center gap-2 p-3" style={{ background: t.hidden ? "#E3E0EC" : `${t.color}55` }}>
                      <div className="relative h-36 w-36">
                        <CharacterArt character={leader} equipped={{}} dim={!!t.hidden} idle={!t.hidden} className="h-full w-full" />
                        {t.hidden && (
                          <span className="absolute inset-0 flex items-center justify-center">
                            <span className="ui-chip bg-ink p-2 text-white">
                              <Lock size={18} />
                            </span>
                          </span>
                        )}
                      </div>
                      <p className="text-base font-bold">
                        {t.emoji} {t.name}
                      </p>
                      <p className="text-sm">{t.hidden ? "???" : leader.name}</p>
                      <p className="min-h-[2.5rem] text-center text-xs leading-relaxed text-ink/80">{t.hidden ? `히든 종족 · ${conditionLabel(t.hidden.condition)}하면 스스로 찾아와요` : t.perk}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <button onClick={() => go(index - 1)} disabled={index === 0} aria-label="이전 종족" className="ui-btn absolute left-0 top-1/2 -translate-y-1/2 bg-white p-1">
              <ChevronLeft size={18} />
            </button>
            <button onClick={() => go(index + 1)} disabled={index === TRIBES.length - 1} aria-label="다음 종족" className="ui-btn absolute right-0 top-1/2 -translate-y-1/2 bg-white p-1">
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="flex justify-center gap-1.5" aria-hidden>
            {TRIBES.map((t, i) => (
              <span key={t.id} className={`h-2 rounded-full transition-all ${i === index ? "w-5 bg-ink" : "w-2 bg-ink/25"}`} />
            ))}
          </div>
          <div className="grid grid-cols-[auto_1fr] gap-3 px-1">
            <button onClick={() => setStep(1)} className="ui-btn bg-white px-3 py-3 text-sm font-bold">
              <ChevronLeft size={18} aria-label="이전" />
            </button>
            <button onClick={() => !locked && onDone({ name: name.trim(), type, tribe: tribe.id })} disabled={locked} className="ui-btn bg-[#FFB347] py-3 font-bold">
              {locked ? "🔒 아직 잠겨 있어요" : `${tribe.emoji} ${tribe.name}으로 시작!`}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
