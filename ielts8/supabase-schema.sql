-- IELTS 8.0 每日 10 分鐘詞彙訓練系統
-- Shares the same Supabase project as pillsreminder and 1takepass (zwrnjqzagbepowsiwzyf),
-- using completely separate tables prefixed with ielts8_ so public.doses and onetake_* are untouched.

create table if not exists public.ielts8_progress (
  profile_id text not null default 'default',
  word_id text not null,
  box integer not null default 0 check (box between 0 and 5),
  next_review_at timestamptz not null default now(),
  last_reviewed_at timestamptz not null default now(),
  attempts integer not null default 0 check (attempts >= 0),
  correct_count integer not null default 0 check (correct_count >= 0),
  wrong_count integer not null default 0 check (wrong_count >= 0),
  streak integer not null default 0 check (streak >= 0),
  learned_date text not null,
  updated_at timestamptz not null default now(),
  primary key (profile_id, word_id)
);

create table if not exists public.ielts8_daily_logs (
  profile_id text not null default 'default',
  log_date text not null,
  mode text not null check (mode in ('floor2', 'daily10')),
  cards_reviewed integer not null default 0 check (cards_reviewed >= 0),
  new_words_learned integer not null default 0 check (new_words_learned >= 0),
  correct_count integer not null default 0 check (correct_count >= 0),
  total_attempts integer not null default 0 check (total_attempts >= 0),
  duration_sec integer not null default 0 check (duration_sec >= 0),
  updated_at timestamptz not null default now(),
  primary key (profile_id, log_date)
);

create table if not exists public.ielts8_writing (
  id text primary key,
  profile_id text not null default 'default',
  entry_date text not null,
  topic text not null check (topic in ('argument', 'environment', 'education', 'technology', 'health', 'economy', 'urban', 'society')),
  prompt_title text not null,
  target_word_ids jsonb not null default '[]'::jsonb,
  used_word_ids jsonb not null default '[]'::jsonb,
  content text not null default '',
  word_count integer not null default 0 check (word_count >= 0),
  ai_feedback text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Required so Supabase Realtime DELETE events filtered by profile_id include profile_id in WAL OLD rows
alter table public.ielts8_writing replica identity full;

create table if not exists public.ielts8_checkins (
  profile_id text not null default 'default',
  quarter text not null check (quarter in ('2026-12', '2027-Q1', '2027-Q2', '2027-Q3', '2027-Q4')),
  vocab_estimate integer check (vocab_estimate is null or vocab_estimate >= 0),
  unknown_per_300 integer check (unknown_per_300 is null or unknown_per_300 >= 0),
  listening double precision check (listening is null or (listening >= 0 and listening <= 9)),
  reading double precision check (reading is null or (reading >= 0 and reading <= 9)),
  writing double precision check (writing is null or (writing >= 0 and writing <= 9)),
  speaking double precision check (speaking is null or (speaking >= 0 and speaking <= 9)),
  notes text not null default '',
  updated_at timestamptz not null default now(),
  primary key (profile_id, quarter)
);

create index if not exists idx_ielts8_progress_review
  on public.ielts8_progress (profile_id, next_review_at);

create index if not exists idx_ielts8_daily_logs_profile_date
  on public.ielts8_daily_logs (profile_id, log_date desc);

create index if not exists idx_ielts8_writing_profile_date
  on public.ielts8_writing (profile_id, entry_date desc, updated_at desc);

create index if not exists idx_ielts8_checkins_profile_updated
  on public.ielts8_checkins (profile_id, updated_at desc);

alter table public.ielts8_progress enable row level security;
alter table public.ielts8_daily_logs enable row level security;
alter table public.ielts8_writing enable row level security;
alter table public.ielts8_checkins enable row level security;

drop policy if exists "ielts8_progress_anon_all" on public.ielts8_progress;
create policy "ielts8_progress_anon_all"
  on public.ielts8_progress
  for all to anon
  using (true)
  with check (true);

drop policy if exists "ielts8_daily_logs_anon_all" on public.ielts8_daily_logs;
create policy "ielts8_daily_logs_anon_all"
  on public.ielts8_daily_logs
  for all to anon
  using (true)
  with check (true);

drop policy if exists "ielts8_writing_anon_all" on public.ielts8_writing;
create policy "ielts8_writing_anon_all"
  on public.ielts8_writing
  for all to anon
  using (true)
  with check (true);

drop policy if exists "ielts8_checkins_anon_all" on public.ielts8_checkins;
create policy "ielts8_checkins_anon_all"
  on public.ielts8_checkins
  for all to anon
  using (true)
  with check (true);

grant select, insert, update, delete on public.ielts8_progress to anon;
grant select, insert, update, delete on public.ielts8_daily_logs to anon;
grant select, insert, update, delete on public.ielts8_writing to anon;
grant select, insert, update, delete on public.ielts8_checkins to anon;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'ielts8_progress'
  ) then
    alter publication supabase_realtime add table public.ielts8_progress;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'ielts8_daily_logs'
  ) then
    alter publication supabase_realtime add table public.ielts8_daily_logs;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'ielts8_writing'
  ) then
    alter publication supabase_realtime add table public.ielts8_writing;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'ielts8_checkins'
  ) then
    alter publication supabase_realtime add table public.ielts8_checkins;
  end if;
end $$;
