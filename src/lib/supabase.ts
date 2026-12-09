import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Supabase 환경변수가 설정돼 있으면 클라우드 저장 사용 가능 */
export const cloudEnabled = Boolean(url && anonKey);

let client: SupabaseClient | null = null;

/** 브라우저에서만 호출. 설정이 없으면 null (로컬 전용 모드) */
export function getSupabase(): SupabaseClient | null {
  if (!cloudEnabled || typeof window === "undefined") return null;
  client ??= createClient(url!, anonKey!, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  return client;
}
