"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

/** 둥근 카드 대화상자. dismissable=false 면 바깥·ESC·닫기 버튼으로 닫히지 않음 (온보딩) */
export function Modal({
  open,
  onClose,
  children,
  className = "",
  z = "z-40",
  label,
  dismissable = true,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  z?: string;
  label: string;
  dismissable?: boolean;
}) {
  useEffect(() => {
    if (!open || !dismissable) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, dismissable]);

  if (!open) return null;
  return (
    <div className={`fixed inset-0 ${z} flex items-center justify-center bg-[#2D2A3E]/60 p-5`} onClick={dismissable ? onClose : undefined}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        className={`ui-card anim-pop relative w-full max-w-sm bg-paper p-5 ${className}`}
      >
        {dismissable && (
          <button onClick={onClose} aria-label="닫기" className="absolute right-2 top-2 p-1.5 text-ink/70 hover:text-ink">
            <X size={20} />
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
