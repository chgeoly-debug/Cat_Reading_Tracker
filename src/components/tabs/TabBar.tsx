"use client";

import { BookPlus, Library, Shirt, type LucideIcon } from "lucide-react";

export type TabId = "write" | "wardrobe" | "shelf";

const TABS: { id: TabId; label: string; Icon: LucideIcon }[] = [
  { id: "write", label: "책 기록하기", Icon: BookPlus },
  { id: "wardrobe", label: "고양이 옷장", Icon: Shirt },
  { id: "shelf", label: "내 책장", Icon: Library },
];

export function TabBar({ tab, onChange, badge }: { tab: TabId; onChange: (t: TabId) => void; badge?: Partial<Record<TabId, number>> }) {
  return (
    <nav role="tablist" className="grid grid-cols-3 gap-1 rounded-2xl bg-orange-100/70 p-1">
      {TABS.map(({ id, label, Icon }) => {
        const on = id === tab;
        return (
          <button
            key={id}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(id)}
            className={`relative flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold transition ${
              on ? "bg-white text-orange-600 shadow-sm" : "text-orange-900/50 hover:text-orange-700"
            }`}
          >
            <Icon size={17} />
            {label}
            {!!badge?.[id] && (
              <span className="absolute right-1.5 top-1 rounded-full bg-amber-400 px-1.5 text-[10px] leading-4 text-white">{badge[id]}</span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
