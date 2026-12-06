alter table public.quiz_attempts
  add column if not exists violation_count integer not null default 0
    check (violation_count between 0 and 200),
  add column if not exists integrity_events jsonb not null default '[]'::jsonb;
