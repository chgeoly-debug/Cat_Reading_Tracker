"use client";

import { useEffect, useState } from "react";
import { Delete, KeyRound } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useAppState } from "@/store/AppStateProvider";
import { DEFAULT_PIN } from "@/lib/storage";

export function PinModal({ open, onClose, onSuccess }: { open: boolean; onClose: () => void; onSuccess: () => void }) {
  const { world } = useAppState();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (open) {
      setPin("");
      setError(false);
    }
  }, [open]);

  function press(d: string) {
    if (pin.length >= 4) return;
    const next = pin + d;
    setError(false);
    setPin(next);
    if (next.length === 4) {
      setTimeout(() => {
        if (next === world.parentPin) onSuccess();
        else {
          setError(true);
          setPin("");
        }
      }, 150);
    }
  }

  // 키보드 숫자 입력 지원
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") setPin((p) => p.slice(0, -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <Modal open={open} onClose={onClose} label="부모 모드 PIN 입력" z="z-50">
      <div className="flex flex-col items-center gap-4 pt-2">
        <div className="px-chip bg-[#D8C8F4] p-3 text-ink">
          <KeyRound size={26} />
        </div>
        <div className="text-center">
          <h2 className="text-lg font-bold">부모님 확인</h2>
          <p className="text-sm text-ink/60">PIN 번호 4자리를 입력해 주세요</p>
        </div>

        <div className={`flex gap-3 ${error ? "anim-shake" : ""}`}>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`px-chip h-4 w-4 ${i < pin.length ? "bg-ink" : error ? "bg-[#FFB4C2]" : "bg-white"}`}
            />
          ))}
        </div>
        <p className="h-4 text-xs font-bold text-[#B83A3A]">{error ? "PIN 번호가 달라요" : ""}</p>

        <div className="grid w-full max-w-[240px] grid-cols-3 gap-3">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map((k, i) =>
            k === "" ? (
              <span key={i} />
            ) : (
              <button
                key={i}
                onClick={() => (k === "del" ? setPin((p) => p.slice(0, -1)) : press(k))}
                aria-label={k === "del" ? "지우기" : k}
                className="px-btn flex h-14 items-center justify-center bg-white text-xl font-bold"
              >
                {k === "del" ? <Delete size={22} /> : k}
              </button>
            ),
          )}
        </div>
        {world.parentPin === DEFAULT_PIN && (
          <p className="text-[11px] text-ink/50">처음 PIN은 0000 이에요. 부모 모드에서 바꿀 수 있어요.</p>
        )}
      </div>
    </Modal>
  );
}
