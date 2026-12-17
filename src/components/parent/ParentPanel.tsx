"use client";

import { useState, type FormEvent } from "react";
import { Check, LogOut, Pencil, RotateCcw, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { GENRE_META } from "@/lib/genres";
import { DEEP_THOUGHT_BONUS, PRAISE_BONUS } from "@/data/catalog";
import { currentStage, resolveBuddy, resolvePartner, resolveRegion, type ProfileProgress } from "@/lib/progress";
import type { BookRecord, UserState } from "@/lib/types";
import { DeepThoughtBadge, StatusBadge, Stars, formatDate } from "@/components/tabs/Bookshelf";
import { EssayToggle } from "@/components/interview/EssayView";
import { TribeBadge, profileEmoji } from "@/components/profile/TribeBadge";
import { BackupSection } from "./BackupSection";
import { CloudSection } from "./CloudSection";

type Entry = { profile: UserState; book: BookRecord };

/** 부모 대시보드 (전체 화면 오버레이): [전체] [첫째] [둘째] 필터 · 승인 · 칭찬 보너스 · 가족 관리 */
export function ParentPanel({ onExit, onAddProfile }: { onExit: () => void; onAddProfile: () => void }) {
  const { profiles, worldProgress, cloud, approveBook, rejectBook, changePin, resetAll, renameProfile, deleteProfile, lockParent } = useAppState();
  const kids = profiles.filter((p) => p.profileType === "child");
  const [filter, setFilter] = useState<string>("all");

  const inFilter = (p: UserState) => filter === "all" || p.childProfileId === filter;
  const entries: Entry[] = profiles.filter(inFilter).flatMap((p) => p.books.filter((b) => !b.deletedAt).map((book) => ({ profile: p, book })));
  const pending = entries.filter((e) => e.book.status === "PENDING").sort((a, b) => a.book.createdAt.localeCompare(b.book.createdAt));
  const history = entries
    .filter((e) => e.book.status !== "PENDING" && e.book.reviewedAt)
    .sort((a, b) => (b.book.reviewedAt ?? "").localeCompare(a.book.reviewedAt ?? ""))
    .slice(0, 12);
  const pendingOf = (id: string) => profiles.find((p) => p.childProfileId === id)?.books.filter((b) => b.status === "PENDING" && !b.deletedAt).length ?? 0;

  const exit = () => {
    lockParent();
    onExit();
  };

  const tabs = [
    { id: "all", label: "전체", n: kids.reduce((s, k) => s + pendingOf(k.childProfileId), 0) },
    ...kids.map((k) => ({ id: k.childProfileId, label: `${profileEmoji(k)} ${k.name}`, n: pendingOf(k.childProfileId) })),
  ];

  return (
    <div className="fixed inset-0 z-40 flex justify-center bg-slate-900/50">
      <div className="anim-slide-up flex h-full w-full max-w-md flex-col bg-[#FFF1E2]">
        <header className="flex items-center justify-between bg-indigo-600 px-4 py-3 text-white">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <ShieldCheck size={20} /> 부모 대시보드
          </h2>
          <button onClick={exit} className="ui-btn flex items-center gap-1 bg-white px-3 py-1.5 text-sm font-bold text-ink">
            <LogOut size={15} /> 나가기
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto p-4">
          {/* 필터 탭 */}
          <nav className="no-scrollbar -mx-1 flex gap-2.5 overflow-x-auto px-2 py-1" role="tablist" aria-label="아이 고르기">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={filter === t.id}
                onClick={() => setFilter(t.id)}
                className={`ui-btn relative shrink-0 px-3 py-1.5 text-sm font-bold ${filter === t.id ? "bg-[#FFB347]" : "bg-white text-ink/70"}`}
              >
                {t.label}
                {t.n > 0 && <span className="ui-chip ml-1 bg-[#FF5A5F] px-1 text-[10px] text-white">{t.n}</span>}
              </button>
            ))}
          </nav>

          <section>
            <h3 className="mb-2 font-bold">
              확인을 기다리는 책 <span className="text-orange-600">{pending.length}</span>권
            </h3>
            {pending.length === 0 ? (
              <p className="ui-card bg-white p-6 text-center text-sm text-ink/65">모든 기록을 확인했어요 👍</p>
            ) : (
              <ul className="space-y-4 px-1">
                {pending.map(({ profile: p, book: b }) => {
                  const g = GENRE_META[b.genre];
                  return (
                    <li key={`${p.childProfileId}:${b.id}`} className="ui-card bg-white p-3">
                      <div className="mb-2 flex items-center gap-1.5">
                        <span className="text-sm font-bold">
                          {profileEmoji(p)} {p.name}
                        </span>
                        <TribeBadge tribe={p.selectedTribe} />
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="ui-chip flex h-11 w-9 shrink-0 items-center justify-center bg-[#FFF1E2] text-lg">{g.emoji}</div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold">{b.title}</p>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink/65">
                            <span>{g.label}</span>
                            <Stars n={b.rating} />
                            <span>{formatDate(b.createdAt)} 기록</span>
                          </div>
                          <p className="mt-0.5 text-[10px] text-ink/65">승인하면 함께할 파트너: {resolvePartner(p).name}</p>
                        </div>
                      </div>
                      {(b.isDeepThoughtCompleted || b.parentConversationTip) && (
                        <div className="mt-2 flex flex-col items-start gap-1.5">
                          {b.isDeepThoughtCompleted && <DeepThoughtBadge className="text-[11px]" />}
                          {b.parentConversationTip && (
                            <p className="rounded-xl bg-[#EBF8FF] px-2.5 py-1.5 text-xs leading-relaxed text-sky-900">
                              <span className="font-bold">💡 부모님 대화 팁</span> · {b.parentConversationTip}
                            </p>
                          )}
                        </div>
                      )}
                      {b.structuredEssay && <EssayToggle essay={b.structuredEssay} label="📝 아이가 쓴 3단 독후감" />}
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <button onClick={() => rejectBook(p.childProfileId, b.id)} className="ui-btn flex items-center justify-center gap-1 bg-[#FFB3C8] py-2 text-sm font-bold">
                          <RotateCcw size={14} /> 다시 읽기
                        </button>
                        <button onClick={() => approveBook(p.childProfileId, b.id)} className="ui-btn flex items-center justify-center gap-1 bg-[#8FE3B4] py-2 text-sm font-bold">
                          <Check size={15} strokeWidth={3} /> 승인{b.isDeepThoughtCompleted ? ` (🧠 +🍬${DEEP_THOUGHT_BONUS} 포함)` : ""}
                        </button>
                        <button onClick={() => approveBook(p.childProfileId, b.id, true)} className="ui-btn col-span-2 bg-[#FFD43B] py-2 text-sm font-bold">
                          🌟 칭찬 보너스 승인 (+별사탕 {PRAISE_BONUS}개)
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {history.length > 0 && (
            <section>
              <h3 className="mb-2 font-bold">최근 처리 내역</h3>
              <ul className="ui-card divide-y divide-dashed divide-ink/20 bg-white">
                {history.map(({ profile: p, book: b }) => (
                  <li key={`${p.childProfileId}:${b.id}`} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                    <span className="truncate">
                      {profileEmoji(p)} {p.name} · {GENRE_META[b.genre].emoji} {b.title}
                      {b.isDeepThoughtCompleted ? " 🧠" : ""}
                    </span>
                    <StatusBadge book={b} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 가족 현황 & 관리 */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">우리 가족</h3>
              <button onClick={onAddProfile} className="ui-btn flex items-center gap-1 bg-white px-2.5 py-1 text-xs font-bold">
                <UserPlus size={14} /> 가족 추가
              </button>
            </div>
            <ul className="space-y-3 px-1">
              {profiles.map((p) => (
                <FamilyRow
                  key={p.childProfileId}
                  p={p}
                  progress={worldProgress.profiles[p.childProfileId]}
                  onRename={renameProfile}
                  onDelete={profiles.length > 1 ? deleteProfile : undefined}
                />
              ))}
            </ul>
          </section>

          <CloudSection />
          <BackupSection />
          <PinChanger onSave={changePin} />

          <section className="pb-6">
            <button
              onClick={() => {
                const where = cloud.email ? " 클라우드와 로그인한 모든 기기에서도 초기화돼요." : "";
                if (confirm(`가족 모두의 독서 기록과 아이템, PIN을 처음 상태로 되돌릴까요? (샘플 데이터로 초기화)${where}`)) {
                  resetAll();
                  exit();
                }
              }}
              className="ui-btn w-full bg-white py-2 text-sm font-bold text-[#E0384A]"
            >
              데이터 전체 초기화
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}

function FamilyRow({
  p,
  progress,
  onRename,
  onDelete,
}: {
  p: UserState;
  progress: ProfileProgress | undefined;
  onRename: (id: string, name: string) => void;
  onDelete?: (id: string) => void;
}) {
  const stage = currentStage(p.unlockedStageIds);
  return (
    <li className="ui-card bg-white p-3 text-[12px]">
      <div className="mb-1 flex items-center gap-1.5">
        <span className="text-sm font-bold">
          {profileEmoji(p)} {p.name}
        </span>
        {p.profileType === "parent" ? <span className="text-[10px] text-ink/70">부모 플레이어</span> : <TribeBadge tribe={p.selectedTribe} />}
        <span className="ml-auto flex gap-1">
          <button
            onClick={() => {
              const name = prompt("새 이름 (12자까지)", p.name);
              if (name) onRename(p.childProfileId, name);
            }}
            aria-label={`${p.name} 이름 바꾸기`}
            className="p-1 text-ink/65 hover:text-ink"
          >
            <Pencil size={14} />
          </button>
          {onDelete && (
            <button
              onClick={() => confirm(`'${p.name}' 프로필을 지울까요? (백업 파일을 먼저 저장해 두면 나중에 되돌릴 수 있어요)`) && onDelete(p.childProfileId)}
              aria-label={`${p.name} 프로필 지우기`}
              className="p-1 text-ink/40 hover:text-[#E0384A]"
            >
              <Trash2 size={14} />
            </button>
          )}
        </span>
      </div>
      <p className="leading-relaxed text-ink/70">
        보상받은 책 {progress?.stats.total ?? 0}권 · 별사탕 {Math.max(0, progress?.starCandies ?? 0)}개 · 퍼즐 조각 {progress?.puzzlePieces ?? 0}개 · 먹물 {progress?.ink ?? 0}
        <br />
        도서관 {stage.percent}% · 아이템 {p.ownedItemIds.length}개 · 사서 {p.unlockedCharacterIds.length}명 · 메인 {resolvePartner(p).name}
        {resolveBuddy(p) ? ` + 파트너 ${resolveBuddy(p)!.name}` : ""} · 📍{resolveRegion(p).name}
      </p>
    </li>
  );
}

function PinChanger({ onSave }: { onSave: (pin: string) => void }) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{4}$/.test(a)) return setMsg({ ok: false, text: "숫자 4자리로 입력해 주세요." });
    if (a !== b) return setMsg({ ok: false, text: "두 PIN이 서로 달라요." });
    onSave(a);
    setA("");
    setB("");
    setMsg({ ok: true, text: "PIN을 바꿨어요." });
  }

  const input = "ui-chip w-full bg-white px-3 py-2 tracking-[.4em] outline-none";
  return (
    <form onSubmit={submit} className="ui-card space-y-3 bg-white p-3">
      <h3 className="font-bold">PIN 번호 바꾸기</h3>
      <div className="grid grid-cols-2 gap-3 px-0.5">
        <input value={a} onChange={(e) => setA(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" type="password" placeholder="새 PIN" className={input} />
        <input value={b} onChange={(e) => setB(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" type="password" placeholder="한 번 더" className={input} />
      </div>
      <div className="flex items-center justify-between">
        <span className={`text-xs font-bold ${msg?.ok ? "text-[#1E9A5A]" : "text-[#E0384A]"}`}>{msg?.text}</span>
        <button type="submit" className="ui-btn bg-[#D7C4FF] px-4 py-1.5 text-sm font-bold">
          저장
        </button>
      </div>
    </form>
  );
}
