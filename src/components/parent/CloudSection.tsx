"use client";

import { useState, type FormEvent } from "react";
import { Cloud, CloudOff, LogOut, RefreshCw } from "lucide-react";
import { useAppState, type SyncStatus } from "@/store/AppStateProvider";

const STATUS_TEXT: Record<SyncStatus, { text: string; cls: string }> = {
  local: { text: "이 기기에만 저장 중", cls: "bg-slate-100 text-slate-500" },
  syncing: { text: "동기화 중…", cls: "bg-sky-100 text-sky-700" },
  synced: { text: "클라우드에 저장됨", cls: "bg-emerald-100 text-emerald-700" },
  offline: { text: "오프라인 (연결되면 자동 저장)", cls: "bg-amber-100 text-amber-700" },
  error: { text: "저장 실패", cls: "bg-rose-100 text-rose-600" },
};

/** 부모 모드 > 클라우드 저장 (이메일 로그인 · 동기화 상태) */
export function CloudSection() {
  const { cloud, signIn, signUp, signOut, syncNow } = useAppState();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!cloud.enabled) {
    return (
      <section className="rounded-2xl bg-white p-3 text-sm text-slate-500">
        <h3 className="mb-1 flex items-center gap-1.5 font-bold text-slate-700">
          <CloudOff size={16} /> 클라우드 저장
        </h3>
        아직 설정되지 않았어요. 지금은 이 기기에만 저장돼요. (설정 방법은 README의 &lsquo;클라우드 저장 설정&rsquo; 참고)
      </section>
    );
  }

  if (cloud.email) {
    const st = STATUS_TEXT[cloud.status];
    return (
      <section className="space-y-2 rounded-2xl bg-white p-3 text-sm">
        <h3 className="flex items-center gap-1.5 font-bold text-slate-700">
          <Cloud size={16} className="text-sky-500" /> 클라우드 저장
        </h3>
        <p className="text-slate-600">
          <b className="font-bold">{cloud.email}</b> 계정으로 저장하고 있어요. 다른 기기에서도 같은 계정으로 로그인하면 기록이 함께 보여요.
        </p>
        <div className="flex items-center justify-between gap-2">
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${st.cls}`}>{st.text}</span>
          <div className="flex gap-1.5">
            <button onClick={syncNow} className="flex items-center gap-1 rounded-xl bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-100">
              <RefreshCw size={13} className={cloud.status === "syncing" ? "animate-spin" : ""} /> 지금 동기화
            </button>
            <button
              onClick={() => confirm("로그아웃할까요? 이 기기의 기록은 남아 있지만 더 이상 자동 저장되지 않아요.") && signOut()}
              className="flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-200"
            >
              <LogOut size={13} /> 로그아웃
            </button>
          </div>
        </div>
      </section>
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      if (mode === "signin") {
        await signIn(email.trim(), password);
      } else {
        const { needsConfirm } = await signUp(email.trim(), password);
        setMsg({
          ok: true,
          text: needsConfirm ? "가입 확인 메일을 보냈어요. 메일의 링크를 누른 뒤 여기서 로그인해 주세요." : "가입 완료! 클라우드 저장을 시작해요.",
        });
        if (needsConfirm) setMode("signin");
      }
      setPassword("");
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "문제가 생겼어요. 다시 시도해 주세요." });
    } finally {
      setBusy(false);
    }
  }

  const input = "w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-sky-400";
  return (
    <form onSubmit={submit} className="space-y-2 rounded-2xl bg-white p-3 text-sm">
      <h3 className="flex items-center gap-1.5 font-bold text-slate-700">
        <Cloud size={16} className="text-sky-500" /> 클라우드 저장
      </h3>
      <p className="text-xs text-slate-500">
        부모님 계정으로 로그인하면 기록이 자동으로 저장돼요. 브라우저를 바꾸거나 데이터를 지워도, 다른 기기에서도 이어서 쓸 수 있어요.
      </p>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        {(["signin", "signup"] as const).map((m) => (
          <button
            type="button"
            key={m}
            onClick={() => {
              setMode(m);
              setMsg(null);
            }}
            className={`rounded-lg py-1.5 text-xs font-bold ${mode === m ? "bg-white text-sky-700 shadow-sm" : "text-slate-500"}`}
          >
            {m === "signin" ? "로그인" : "처음이에요 (가입)"}
          </button>
        ))}
      </div>
      <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" required placeholder="부모님 이메일" className={input} />
      <input
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        type="password"
        autoComplete={mode === "signin" ? "current-password" : "new-password"}
        minLength={6}
        required
        placeholder="비밀번호 (6자 이상)"
        className={input}
      />
      <div className="flex items-center justify-between gap-2">
        <span className={`text-xs font-bold ${msg?.ok ? "text-emerald-600" : "text-rose-500"}`}>{msg?.text}</span>
        <button type="submit" disabled={busy} className="shrink-0 rounded-xl bg-sky-600 px-4 py-1.5 text-sm font-bold text-white hover:bg-sky-700 disabled:opacity-50">
          {busy ? "잠시만요…" : mode === "signin" ? "로그인" : "가입하기"}
        </button>
      </div>
    </form>
  );
}
