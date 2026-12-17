"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { StructuredEssay } from "@/lib/types";

/** 3단 독후감 문단 이름 (화면·부모 카드 공통) */
export const ESSAY_PARTS: { key: "summary" | "deepThought" | "myOpinion"; label: string; emoji: string; bg: string; ring: string }[] = [
  { key: "summary", label: "① 줄거리와 중심 사건", emoji: "📖", bg: "#FFF7E0", ring: "#F6AD55" },
  { key: "deepThought", label: "② 마음이 움직인 이유", emoji: "💗", bg: "#FFF5F7", ring: "#F687B3" },
  { key: "myOpinion", label: "③ 나의 상상과 다짐", emoji: "🌱", bg: "#F0FFF4", ring: "#68D391" },
];

/** 독후감 세 문단 카드 (읽기 전용) */
export function EssayCards({ essay, compact = false }: { essay: StructuredEssay; compact?: boolean }) {
  return (
    <div className={`flex flex-col ${compact ? "gap-2" : "gap-3"}`}>
      {ESSAY_PARTS.map((p) => (
        <section key={p.key} className={`ui-card ${compact ? "p-2.5" : "p-3"}`} style={{ background: p.bg, ["--ring" as string]: p.ring }}>
          <h4 className={`mb-1 font-bold ${compact ? "text-xs" : "text-sm"}`}>
            {p.emoji} {p.label}
          </h4>
          <p className={`whitespace-pre-wrap leading-relaxed ${compact ? "text-xs" : "text-sm"}`}>{essay[p.key]}</p>
        </section>
      ))}
    </div>
  );
}

/** 접었다 펼치는 독후감 (책장 · 부모 승인 카드) */
export function EssayToggle({ essay, label = "📝 독후감 읽기", defaultOpen = false }: { essay: StructuredEssay; label?: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-xl bg-[#FFF7E0] px-3 py-1.5 text-xs font-bold text-orange-700"
      >
        <span>
          {label} <span className="font-normal text-ink/60">({essay.fullText.replace(/\n/g, "").length}자)</span>
        </span>
        <ChevronDown size={14} className={`transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="anim-fade mt-2">
          <EssayCards essay={essay} compact />
        </div>
      )}
    </div>
  );
}
