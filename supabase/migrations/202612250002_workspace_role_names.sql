alter table public.studio_workspace_memberships
  add column if not exists discord_role_names text[] not null default '{}';
