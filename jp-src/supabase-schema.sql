-- 仙台・藏王 2027 冬日旅程手冊 (/jp/)
-- Shares the existing Supabase project (zwrnjqzagbepowsiwzyf) using one isolated
-- table public.jp_trip_state so public.doses, onetake_*, and ielts8_* remain untouched.
-- Note: Personal email generator fields (name, email, booking references) stay strictly
-- in local browser storage (jp_sendai_2027_email_local_v1) and are NEVER synced here.

create table if not exists public.jp_trip_state (
  room_code text primary key
    check (char_length(room_code) between 1 and 32 and room_code ~ '^[a-z0-9-]+$'),
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists idx_jp_trip_state_updated_at
  on public.jp_trip_state (updated_at desc);

alter table public.jp_trip_state enable row level security;

drop policy if exists "jp_trip_state_anon_all" on public.jp_trip_state;
create policy "jp_trip_state_anon_all"
  on public.jp_trip_state
  for all to anon
  using (true)
  with check (true);

grant select, insert, update, delete on public.jp_trip_state to anon;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'jp_trip_state'
  ) then
    alter publication supabase_realtime add table public.jp_trip_state;
  end if;
end $$;
