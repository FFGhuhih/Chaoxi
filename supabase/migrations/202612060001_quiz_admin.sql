create extension if not exists pgcrypto;

create table if not exists public.studio_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  discord_id text not null unique,
  display_name text not null default 'Discord User',
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  discord_id text not null,
  display_name text not null,
  category text not null,
  level text not null,
  correct_count integer not null check (correct_count between 0 and 20),
  total_questions integer not null default 20 check (total_questions = 20),
  score integer not null check (score between 0 and 100),
  task_consent text,
  other_consent text,
  terms_check text,
  submitted_at timestamptz not null default now(),
  sheet_synced boolean not null default false,
  sheet_sync_error text
);

create index if not exists quiz_attempts_user_submitted_idx
  on public.quiz_attempts (user_id, submitted_at desc);
create index if not exists quiz_attempts_discord_submitted_idx
  on public.quiz_attempts (discord_id, submitted_at desc);

create table if not exists public.quiz_answers (
  id bigint generated always as identity primary key,
  attempt_id uuid not null references public.quiz_attempts(id) on delete cascade,
  question_id text not null,
  question_text text not null,
  selected_answer text not null,
  correct_answer text not null,
  is_correct boolean not null,
  points_earned integer not null check (points_earned between 0 and 5),
  points_possible integer not null default 5 check (points_possible = 5),
  unique (attempt_id, question_id)
);

alter table public.studio_profiles enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_answers enable row level security;

revoke all on table public.studio_profiles from anon, authenticated;
revoke all on table public.quiz_attempts from anon, authenticated;
revoke all on table public.quiz_answers from anon, authenticated;
grant all on table public.studio_profiles to service_role;
grant all on table public.quiz_attempts to service_role;
grant all on table public.quiz_answers to service_role;
grant usage, select on sequence public.quiz_answers_id_seq to service_role;
