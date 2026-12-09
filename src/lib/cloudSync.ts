import type { SupabaseClient } from "@supabase/supabase-js";
import { mergeStates } from "./merge";
import { normalizeState } from "./storage";
import type { AppState } from "./types";

// 테이블 정의는 supabase/schema.sql 참고 (가족 계정당 1행, RLS 로 본인 행만 접근)
const TABLE = "app_state";

export async function fetchRemote(sb: SupabaseClient, userId: string): Promise<AppState | null> {
  const { data, error } = await sb.from(TABLE).select("state").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return data ? normalizeState(data.state) : null;
}

/** 클라우드 최신본을 가져와 로컬과 병합한 뒤 저장. 저장된(병합된) 상태를 돌려줌 */
export async function pushRemote(sb: SupabaseClient, userId: string, local: AppState): Promise<AppState> {
  const remote = await fetchRemote(sb, userId);
  const merged = remote ? mergeStates(local, remote) : local;
  const { error } = await sb.from(TABLE).upsert({ user_id: userId, state: merged, updated_at: new Date().toISOString() });
  if (error) throw error;
  return merged;
}

/** 다른 기기에서 저장한 변경을 실시간으로 받기. 해제 함수를 돌려줌 */
export function subscribeRemote(sb: SupabaseClient, userId: string, onState: (s: AppState) => void): () => void {
  const channel = sb
    .channel(`app_state:${userId}`)
    .on("postgres_changes", { event: "*", schema: "public", table: TABLE, filter: `user_id=eq.${userId}` }, (payload) => {
      const row = payload.new as { state?: unknown } | undefined;
      const s = row?.state ? normalizeState(row.state) : null;
      if (s) onState(s);
    })
    .subscribe();
  return () => {
    sb.removeChannel(channel);
  };
}
