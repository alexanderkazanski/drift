-- Drift sleep soundscape app — runs on the shared journal/Stillpoint project.
-- Users authenticate with the shared auth.users pool (one login across apps).

create table if not exists public.sleep_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  soundscape text not null,
  seconds integer not null default 0,
  target_seconds integer not null default 0,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.sleep_sessions enable row level security;

create policy "sleep_sessions_select_own" on public.sleep_sessions
  for select using (auth.uid() = user_id);
create policy "sleep_sessions_insert_own" on public.sleep_sessions
  for insert with check (auth.uid() = user_id);

create table if not exists public.sleep_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  night date not null,
  quality smallint not null check (quality between 1 and 5),
  note text,
  created_at timestamptz not null default now(),
  unique (user_id, night)
);

alter table public.sleep_logs enable row level security;

create policy "sleep_logs_select_own" on public.sleep_logs
  for select using (auth.uid() = user_id);
create policy "sleep_logs_insert_own" on public.sleep_logs
  for insert with check (auth.uid() = user_id);
create policy "sleep_logs_update_own" on public.sleep_logs
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
