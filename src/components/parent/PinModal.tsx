"use client";

import { useEffect, useState } from "react";
import { Delete, KeyRound } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useAppState } from "@/store/AppStateProvider";
import { DEFAULT_PIN } from "@/lib/storage";

export function PinModal({ open, onClose, onSuccess }: { open: boolean; onClose: () => void; onSuccess: () => void }) {
  const { state } = useAppState();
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
        if (next === state.parentPin) onSuccess();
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
        <div className="rounded-full bg-indigo-100 p-3 text-indigo-600">
          <KeyRound size={26} />
        </div>
        <div className="text-center">
          <h2 className="text-lg font-bold text-slate-800">부모님 확인</h2>
          <p className="text-sm text-slate-500">PIN 번호 4자리를 입력해 주세요</p>
        </div>

        <div className={`flex gap-3 ${error ? "anim-shake" : ""}`}>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`h-4 w-4 rounded-full border-2 transition ${
                i < pin.length ? "border-indigo-500 bg-indigo-500" : error ? "border-rose-400" : "border-slate-300"
              }`}
            />
          ))}
        </div>
        <p className="h-4 text-xs font-bold text-rose-500">{error ? "PIN 번호가 달라요" : ""}</p>

        <div className="grid w-full max-w-[240px] grid-cols-3 gap-2">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map((k, i) =>
            k === "" ? (
              <span key={i} />
            ) : (
              <button
                key={i}
                onClick={() => (k === "del" ? setPin((p) => p.slice(0, -1)) : press(k))}
                aria-label={k === "del" ? "지우기" : k}
                className="flex h-14 items-center justify-center rounded-2xl bg-slate-100 text-xl font-bold text-slate-700 transition hover:bg-slate-200 active:scale-95"
              >
                {k === "del" ? <Delete size={22} /> : k}
              </button>
            ),
          )}
        </div>
        {state.parentPin === DEFAULT_PIN && (
          <p className="text-[11px] text-slate-400">처음 PIN은 0000 이에요. 부모 모드에서 바꿀 수 있어요.</p>
        )}
      </div>
    </Modal>
  );
}
