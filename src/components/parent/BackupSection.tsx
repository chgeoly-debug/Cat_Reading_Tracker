"use client";

import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { useAppState } from "@/store/AppStateProvider";
import { downloadBackup, readBackupFile } from "@/lib/backup";

/** 부모 모드 > 백업 파일 저장/불러오기 */
export function BackupSection() {
  const { world, importBackup } = useAppState();
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    try {
      const incoming = await readBackupFile(file);
      const live = incoming.profiles.filter((p) => !p.deletedAt);
      const count = live.reduce((n, p) => n + p.books.filter((b) => !b.deletedAt).length, 0);
      if (!confirm(`백업 파일의 가족 ${live.length}명 · 책 기록 ${count}권을 지금 기록과 합칠까요?`)) return;
      importBackup(incoming);
      setMsg({ ok: true, text: "백업을 불러왔어요." });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "불러오지 못했어요." });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const btn = "flex items-center justify-center gap-1.5 ui-chip py-2 text-sm font-bold";
  return (
    <section className="space-y-2 ui-card bg-white p-3 text-sm">
      <h3 className="font-bold text-ink">백업 파일</h3>
      <p className="text-xs text-ink/70">
        가족 모두의 기록을 파일로 저장해 두면, 새 기기나 브라우저에서 불러와 이어서 쓸 수 있어요. 불러오면 지금 기록과 합쳐지고 지워지지 않아요.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => {
            downloadBackup(world);
            setMsg({ ok: true, text: "백업 파일을 저장했어요." });
          }}
          className={`${btn} bg-indigo-50 text-indigo-700 hover:bg-indigo-100`}
        >
          <Download size={15} /> 백업 파일 저장
        </button>
        <button onClick={() => fileRef.current?.click()} className={`${btn} bg-slate-100 text-ink/80 hover:bg-slate-200`}>
          <Upload size={15} /> 백업 불러오기
        </button>
      </div>
      <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      {msg && <p className={`text-xs font-bold ${msg.ok ? "text-emerald-600" : "text-rose-500"}`}>{msg.text}</p>}
    </section>
  );
}
