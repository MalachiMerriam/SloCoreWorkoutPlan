-- ============================================================
-- Frisbee Fit - Supabase Database Schema
-- Run this in your Supabase SQL Editor:
-- https://supabase.com/dashboard -> Your Project -> SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- PROFILES
-- Extends Supabase auth.users with extra team info
-- ============================================================
create table public.profiles (
  id           uuid references auth.users(id) on delete cascade primary key,
  name         text not null,
  email        text not null,
  position     text check (position in ('handler', 'cutter', 'hybrid')) default 'cutter',
  fitness_level text check (fitness_level in ('beginner', 'intermediate', 'advanced')) default 'beginner',
  avatar_url   text,
  created_at   timestamptz default now()
);

-- Auto-create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'Teammate'),
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- WORKOUT PLANS
-- Assigned to individual players by a coach/admin
-- ============================================================
create table public.workout_plans (
  id            uuid default uuid_generate_v4() primary key,
  assigned_to   uuid references public.profiles(id) on delete cascade not null,
  created_by    uuid references public.profiles(id) on delete set null,
  title         text not null,
  description   text default '',
  exercises     jsonb not null default '[]',
  week_number   int not null default 1,
  created_at    timestamptz default now()
);

-- ============================================================
-- WORKOUT LOGS
-- Recorded each time a player completes a workout
-- ============================================================
create table public.workout_logs (
  id               uuid default uuid_generate_v4() primary key,
  user_id          uuid references public.profiles(id) on delete cascade not null,
  workout_plan_id  uuid references public.workout_plans(id) on delete set null,
  completed_at     timestamptz default now(),
  notes            text,
  duration_minutes int not null default 0
);

-- ============================================================
-- REACTIONS
-- Emoji reactions on completed workout logs
-- ============================================================
create table public.reactions (
  id              uuid default uuid_generate_v4() primary key,
  workout_log_id  uuid references public.workout_logs(id) on delete cascade not null,
  user_id         uuid references public.profiles(id) on delete cascade not null,
  emoji           text check (emoji in ('💪', '🔥', '👏', '⚡', '🥏')) not null,
  created_at      timestamptz default now(),
  unique (workout_log_id, user_id, emoji)
);

-- ============================================================
-- COMMENTS
-- Text comments on completed workout logs
-- ============================================================
create table public.comments (
  id              uuid default uuid_generate_v4() primary key,
  workout_log_id  uuid references public.workout_logs(id) on delete cascade not null,
  user_id         uuid references public.profiles(id) on delete cascade not null,
  message         text not null,
  created_at      timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Controls who can read/write what
-- ============================================================

alter table public.profiles      enable row level security;
alter table public.workout_plans enable row level security;
alter table public.workout_logs  enable row level security;
alter table public.reactions     enable row level security;
alter table public.comments      enable row level security;

-- Profiles: anyone on the team can read, only you can update yours
create policy "Profiles are viewable by all authenticated users"
  on public.profiles for select using (auth.role() = 'authenticated');

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Workout plans: viewable by assigned user + all teammates
create policy "Workout plans viewable by authenticated users"
  on public.workout_plans for select using (auth.role() = 'authenticated');

create policy "Workout plans insertable by authenticated users"
  on public.workout_plans for insert with check (auth.role() = 'authenticated');

-- Workout logs: all teammates can read, only owner can insert
create policy "Workout logs viewable by authenticated users"
  on public.workout_logs for select using (auth.role() = 'authenticated');

create policy "Users can insert own workout logs"
  on public.workout_logs for insert with check (auth.uid() = user_id);

create policy "Users can update own workout logs"
  on public.workout_logs for update using (auth.uid() = user_id);

-- Reactions: all authenticated users can view and react
create policy "Reactions viewable by authenticated users"
  on public.reactions for select using (auth.role() = 'authenticated');

create policy "Users can insert own reactions"
  on public.reactions for insert with check (auth.uid() = user_id);

create policy "Users can delete own reactions"
  on public.reactions for delete using (auth.uid() = user_id);

-- Comments: all authenticated users can view, only owner can insert
create policy "Comments viewable by authenticated users"
  on public.comments for select using (auth.role() = 'authenticated');

create policy "Users can insert own comments"
  on public.comments for insert with check (auth.uid() = user_id);

create policy "Users can delete own comments"
  on public.comments for delete using (auth.uid() = user_id);

-- ============================================================
-- SAMPLE DATA (optional - delete if not needed)
-- ============================================================

-- Insert a sample workout plan (replace user IDs after signup)
-- insert into public.workout_plans (assigned_to, created_by, title, description, exercises, week_number)
-- values (
--   '<your-user-id>',
--   '<coach-user-id>',
--   'Week 1 Speed & Agility',
--   'Focus on explosive starts and lateral movement for cutting.',
--   '[
--     {"name": "Sprint Intervals", "sets": 6, "duration_seconds": 30, "rest_seconds": 60, "notes": "80% effort"},
--     {"name": "Lateral Shuffles", "sets": 4, "reps": 20, "rest_seconds": 45},
--     {"name": "Box Jumps", "sets": 3, "reps": 10, "rest_seconds": 60},
--     {"name": "Deep Squats", "sets": 3, "reps": 15, "rest_seconds": 45}
--   ]',
--   1
-- );
