"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

export function Modal({
  open,
  onClose,
  children,
  className = "",
  z = "z-40",
  label,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  z?: string;
  label: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className={`fixed inset-0 ${z} flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm`} onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        className={`anim-pop relative w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl ${className}`}
      >
        <button onClick={onClose} aria-label="닫기" className="absolute right-3 top-3 rounded-full p-1.5 text-slate-400 hover:bg-slate-100">
          <X size={20} />
        </button>
        {children}
      </div>
    </div>
  );
}
