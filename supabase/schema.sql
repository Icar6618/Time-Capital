-- TIME CAPITAL 3.0 — Supabase Schema (Cloud Sync + Live Arena)
-- Run this entire script once in Supabase Dashboard -> SQL Editor

-- 1. User profiles & live league stats
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Гравець',
  avatar text not null default '👑',
  xp integer not null default 0,
  weekly_xp integer not null default 0,
  time_balance integer not null default 0,
  streak_days integer not null default 0,
  league_tier integer not null default 1 check (league_tier between 1 and 15),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- 2. Full Cloud Sync snapshot (all tc3_* localStorage data)
create table if not exists public.user_cloud_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_cloud_snapshots enable row level security;

create policy "Users can read own cloud snapshot"
  on public.user_cloud_snapshots for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can upsert own cloud snapshot"
  on public.user_cloud_snapshots for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own cloud snapshot"
  on public.user_cloud_snapshots for update
  to authenticated
  using (auth.uid() = user_id);

-- 3. Viral 48h Arena Invites
create table if not exists public.arena_invites (
  invite_id text primary key,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  sender_name text not null,
  sender_streak integer not null default 0,
  accepted_by uuid references public.profiles(id) on delete set null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.arena_invites enable row level security;

create policy "Invites readable by authenticated users"
  on public.arena_invites for select
  to authenticated
  using (true);

create policy "Users can create invites"
  on public.arena_invites for insert
  to authenticated
  with check (auth.uid() = sender_id);

create policy "Users can accept invites"
  on public.arena_invites for update
  to authenticated
  using (accepted_by is null);

-- 4. Friend Streaks & Live Nudges
create table if not exists public.friend_streaks (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references public.profiles(id) on delete cascade,
  user_b uuid not null references public.profiles(id) on delete cascade,
  days_count integer not null default 0,
  last_done_a date,
  last_done_b date,
  last_nudge_at timestamptz,
  last_nudge_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  unique(user_a, user_b)
);

alter table public.friend_streaks enable row level security;

create policy "Participants can view friend streaks"
  on public.friend_streaks for select
  to authenticated
  using (auth.uid() = user_a or auth.uid() = user_b);

create policy "Participants can insert friend streaks"
  on public.friend_streaks for insert
  to authenticated
  with check (auth.uid() = user_a or auth.uid() = user_b);

create policy "Participants can update friend streaks"
  on public.friend_streaks for update
  to authenticated
  using (auth.uid() = user_a or auth.uid() = user_b);

-- 5. Live Arena Activity Feed & Kudos
create table if not exists public.arena_feed_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_type text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.arena_feed_events enable row level security;

create policy "Feed readable by authenticated users"
  on public.arena_feed_events for select
  to authenticated
  using (true);

create policy "Users can post own feed events"
  on public.arena_feed_events for insert
  to authenticated
  with check (auth.uid() = user_id);
