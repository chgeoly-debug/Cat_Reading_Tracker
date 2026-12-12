import { getTribeSafe } from "@/data/catalog";
import type { UserState } from "@/lib/types";

/** 프로필 아이콘: 부모 🛡️, 아이는 종족 이모지 (온보딩 전 🥚) */
export function profileEmoji(p: Pick<UserState, "profileType" | "selectedTribe">): string {
  if (p.profileType === "parent") return "🛡️";
  return p.selectedTribe ? getTribeSafe(p.selectedTribe).emoji : "🥚";
}

export function TribeBadge({ tribe, className = "" }: { tribe: UserState["selectedTribe"]; className?: string }) {
  if (!tribe) return <span className={`px-chip bg-white px-1.5 text-[10px] ${className}`}>🥚 종족 고르는 중</span>;
  const t = getTribeSafe(tribe);
  return (
    <span className={`px-chip inline-flex items-center gap-0.5 px-1.5 text-[10px] font-bold text-ink ${className}`} style={{ background: t.color }}>
      {t.emoji} {t.name}
    </span>
  );
}
