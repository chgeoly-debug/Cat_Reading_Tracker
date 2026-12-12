import { migrateWorldState } from "../utils/migration";
import type { WorldState } from "./types";

const APP_ID = "nyang-bookstore";

/** 현재 상태를 JSON 파일로 내려받기 */
export function downloadBackup(state: WorldState) {
  const payload = { app: APP_ID, version: 2, exportedAt: new Date().toISOString(), state };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const d = new Date();
  const ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const a = document.createElement("a");
  a.href = url;
  a.download = `nyang-bookstore-backup-${ymd}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** 백업 파일을 읽어 검증된 WorldState 로 변환 (예전 버전 백업도 마이그레이션). 잘못된 파일이면 한국어 메시지로 throw */
export async function readBackupFile(file: File): Promise<WorldState> {
  let raw: unknown;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    throw new Error("파일을 읽을 수 없어요. 냥이 책방 백업 파일(.json)인지 확인해 주세요.");
  }
  const wrapped = raw && typeof raw === "object" && "state" in raw ? (raw as { state: unknown }).state : raw;
  const state = migrateWorldState(wrapped);
  if (!state) throw new Error("냥이 책방 백업 파일이 아니에요.");
  return state;
}
