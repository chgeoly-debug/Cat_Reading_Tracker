"use client";

export type TabId = "write" | "wardrobe" | "collection" | "shelf";

const TABS: { id: TabId; label: string; emoji: string }[] = [
  { id: "write", label: "기록", emoji: "📖" },
  { id: "wardrobe", label: "옷장", emoji: "👕" },
  { id: "collection", label: "도감", emoji: "🧩" },
  { id: "shelf", label: "책장", emoji: "📜" },
];

export function TabBar({ tab, onChange, badge }: { tab: TabId; onChange: (t: TabId) => void; badge?: Partial<Record<TabId, number | string>> }) {
  return (
    <nav role="tablist" className="grid grid-cols-4 gap-2.5 px-1">
      {TABS.map(({ id, label, emoji }) => {
        const on = id === tab;
        return (
          <button
            key={id}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(id)}
            className={`ui-btn relative flex items-center justify-center gap-1 py-2 text-sm font-bold ${on ? "bg-[#FFB347] text-ink" : "bg-white text-ink/75"}`}
          >
            <span>{emoji}</span>
            {label}
            {!!badge?.[id] && <span className="ui-chip absolute -right-1 -top-2 bg-[#FF5A5F] px-1 text-[10px] leading-4 text-white">{badge[id]}</span>}
          </button>
        );
      })}
    </nav>
  );
}
