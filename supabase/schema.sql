-- 냥이 책방 클라우드 저장용 테이블
-- Supabase 대시보드 > SQL Editor 에 붙여 넣고 Run 하세요. (여러 번 실행해도 안전)

-- 가족(부모 계정)당 1행. 앱 상태 전체를 JSON 으로 저장
create table if not exists public.app_state (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  state      jsonb       not null,
  updated_at timestamptz not null default now()
);

-- 본인 계정의 행만 읽고 쓸 수 있도록 (Row Level Security)
alter table public.app_state enable row level security;

drop policy if exists "app_state_select_own" on public.app_state;
create policy "app_state_select_own" on public.app_state
  for select using (auth.uid() = user_id);

drop policy if exists "app_state_insert_own" on public.app_state;
create policy "app_state_insert_own" on public.app_state
  for insert with check (auth.uid() = user_id);

drop policy if exists "app_state_update_own" on public.app_state;
create policy "app_state_update_own" on public.app_state
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 다른 기기의 변경을 실시간으로 받기 위해 Realtime 에 등록
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'app_state'
  ) then
    alter publication supabase_realtime add table public.app_state;
  end if;
end $$;
