"use client";

import { useState, type FormEvent } from "react";
import { Check, LogOut, RotateCcw, ShieldCheck } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { GENRE_META } from "@/lib/genres";
import { StatusBadge, Stars, formatDate } from "@/components/tabs/Bookshelf";
import { BackupSection } from "./BackupSection";
import { CloudSection } from "./CloudSection";

/** 부모 승인 관리 화면 (전체 화면 오버레이) */
export function ParentPanel({ onExit }: { onExit: () => void }) {
  const { state, books, stats, cloud, stage, partner, approveBook, rejectBook, changePin, resetAll } = useAppState();
  const pending = books.filter((b) => b.status === "PENDING").sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const history = books
    .filter((b) => b.status !== "PENDING" && b.reviewedAt)
    .sort((a, b) => (b.reviewedAt ?? "").localeCompare(a.reviewedAt ?? ""))
    .slice(0, 10);

  return (
    <div className="fixed inset-0 z-40 flex justify-center bg-slate-900/40 backdrop-blur-sm">
      <div className="anim-slide-up flex h-full w-full max-w-md flex-col bg-slate-50 shadow-2xl">
        <header className="flex items-center justify-between bg-indigo-600 px-4 py-3 text-white">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <ShieldCheck size={20} /> 부모님 확인 모드
          </h2>
          <button onClick={onExit} className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-sm font-bold hover:bg-white/25">
            <LogOut size={15} /> 나가기
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto p-4">
          <section>
            <h3 className="mb-2 font-bold text-slate-700">
              확인을 기다리는 책 <span className="text-indigo-600">{pending.length}</span>권
            </h3>
            {pending.length === 0 ? (
              <p className="rounded-2xl bg-white p-6 text-center text-sm text-slate-400">모든 기록을 확인했어요 👍</p>
            ) : (
              <ul className="space-y-2">
                {pending.map((b) => {
                  const g = GENRE_META[b.genre];
                  return (
                    <li key={b.id} className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-11 w-9 shrink-0 items-center justify-center rounded-lg border text-lg ${g.chip}`}>{g.emoji}</div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold text-slate-800">{b.title}</p>
                          <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                            <span>{g.label}</span>
                            <Stars n={b.rating} />
                            <span>{formatDate(b.createdAt)} 기록</span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          onClick={() => rejectBook(b.id)}
                          className="flex items-center justify-center gap-1 rounded-xl bg-rose-50 py-2 text-sm font-bold text-rose-600 hover:bg-rose-100 active:scale-[.98]"
                        >
                          <RotateCcw size={15} /> 다시 읽기
                        </button>
                        <button
                          onClick={() => approveBook(b.id)}
                          className="flex items-center justify-center gap-1 rounded-xl bg-emerald-500 py-2 text-sm font-bold text-white hover:bg-emerald-600 active:scale-[.98]"
                        >
                          <Check size={15} strokeWidth={3} /> 승인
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
              <h3 className="mb-2 font-bold text-slate-700">최근 처리 내역</h3>
              <ul className="divide-y divide-slate-100 rounded-2xl bg-white">
                {history.map((b) => (
                  <li key={b.id} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                    <span className="truncate text-slate-600">
                      {GENRE_META[b.genre].emoji} {b.title}
                    </span>
                    <StatusBadge status={b.status} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="rounded-2xl bg-white p-3 text-sm text-slate-600">
            <h3 className="mb-1 font-bold text-slate-700">아이 독서 현황</h3>
            승인된 책 총 {stats.total}권 · 보유 아이템 {state.ownedItemIds.length}개 · 친구 {state.unlockedCharacterIds.length}명 · 별사탕 {state.starCandies}개
            <br />
            도서관 단계: {stage.name} · 파트너: {partner.name}
          </section>

          <CloudSection />
          <BackupSection />
          <PinChanger onSave={changePin} />

          <section className="pb-6">
            <button
              onClick={() => {
                const where = cloud.email ? " 클라우드와 로그인한 모든 기기에서도 초기화돼요." : "";
                if (confirm(`모든 독서 기록과 아이템, PIN을 처음 상태로 되돌릴까요? (샘플 데이터로 초기화)${where}`)) {
                  resetAll();
                  onExit();
                }
              }}
              className="w-full rounded-xl border border-rose-200 py-2 text-sm font-bold text-rose-500 hover:bg-rose-50"
            >
              데이터 전체 초기화
            </button>
          </section>
        </div>
      </div>
    </div>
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

  const input = "w-full rounded-xl border border-slate-200 px-3 py-2 tracking-[.4em] outline-none focus:border-indigo-400";
  return (
    <form onSubmit={submit} className="space-y-2 rounded-2xl bg-white p-3">
      <h3 className="font-bold text-slate-700">PIN 번호 바꾸기</h3>
      <div className="grid grid-cols-2 gap-2">
        <input value={a} onChange={(e) => setA(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" type="password" placeholder="새 PIN" className={input} />
        <input value={b} onChange={(e) => setB(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" type="password" placeholder="한 번 더" className={input} />
      </div>
      <div className="flex items-center justify-between">
        <span className={`text-xs font-bold ${msg?.ok ? "text-emerald-600" : "text-rose-500"}`}>{msg?.text}</span>
        <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-1.5 text-sm font-bold text-white hover:bg-indigo-700">
          저장
        </button>
      </div>
    </form>
  );
}
