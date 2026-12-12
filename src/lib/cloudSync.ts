import type { SupabaseClient } from "@supabase/supabase-js";
import { migrateWorldState } from "../utils/migration";
import { mergeWorlds } from "./merge";
import type { WorldState } from "./types";

// 테이블 정의는 supabase/schema.sql 참고 (가족 계정당 1행 = WorldState 1개, RLS 로 본인 행만 접근)
// 예전 버전(v1·v2)이 저장한 행도 읽을 때 마이그레이션됩니다.
const TABLE = "app_state";

/** 클라우드 상태를 현재 형식으로 마이그레이션해서 가져옴. 행이 없으면 null */
export async function fetchRemote(sb: SupabaseClient, userId: string): Promise<WorldState | null> {
  const { data, error } = await sb.from(TABLE).select("state").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const migrated = migrateWorldState(data.state);
  // 행은 있는데 읽을 수 없으면 덮어쓰지 않도록 중단 (클라우드 데이터 보호)
  if (!migrated) throw new Error("클라우드 데이터를 읽을 수 없어 저장을 멈췄어요.");
  return migrated;
}

/** 클라우드 최신본을 가져와 로컬과 병합한 뒤 저장. 저장된(병합된) 상태를 돌려줌 */
export async function pushRemote(sb: SupabaseClient, userId: string, local: WorldState): Promise<WorldState> {
  const remote = await fetchRemote(sb, userId);
  const merged = remote ? mergeWorlds(local, remote) : local;
  const { error } = await sb.from(TABLE).upsert({ user_id: userId, state: merged, updated_at: new Date().toISOString() });
  if (error) throw error;
  return merged;
}

/** 다른 기기에서 저장한 변경을 실시간으로 받기. 해제 함수를 돌려줌 */
export function subscribeRemote(sb: SupabaseClient, userId: string, onState: (s: WorldState) => void): () => void {
  const channel = sb
    .channel(`app_state:${userId}`)
    .on("postgres_changes", { event: "*", schema: "public", table: TABLE, filter: `user_id=eq.${userId}` }, (payload) => {
      const row = payload.new as { state?: unknown } | undefined;
      const s = row?.state ? migrateWorldState(row.state) : null;
      if (s) onState(s);
    })
    .subscribe();
  return () => {
    sb.removeChannel(channel);
  };
}
