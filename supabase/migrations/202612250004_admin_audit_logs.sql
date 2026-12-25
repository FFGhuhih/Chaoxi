create table if not exists public.studio_admin_audit_logs (
  id bigint generated always as identity primary key,
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_discord_id text not null,
  actor_display_name text not null,
  action text not null,
  target_discord_id text,
  target_display_name text,
  guild_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists studio_admin_audit_logs_created_at_idx
  on public.studio_admin_audit_logs (created_at desc);

alter table public.studio_admin_audit_logs enable row level security;
revoke all on table public.studio_admin_audit_logs from anon, authenticated;
grant all on table public.studio_admin_audit_logs to service_role;
