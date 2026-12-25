create table if not exists public.studio_workspace_roles (
  guild_id text not null check (guild_id in ('1335338341847269426', '1279078049035321398')),
  user_id uuid not null references public.studio_profiles(user_id) on delete cascade,
  discord_id text not null,
  role text not null check (role in ('owner', 'admin')),
  granted_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  primary key (guild_id, user_id),
  unique (guild_id, discord_id)
);

create table if not exists public.studio_workspace_memberships (
  guild_id text not null check (guild_id in ('1335338341847269426', '1279078049035321398')),
  user_id uuid not null references public.studio_profiles(user_id) on delete cascade,
  discord_id text not null,
  display_name text not null,
  nickname text,
  discord_role_ids text[] not null default '{}',
  discord_role_names text[] not null default '{}',
  joined_at timestamptz,
  last_verified_at timestamptz not null default now(),
  primary key (guild_id, user_id),
  unique (guild_id, discord_id)
);

create index if not exists studio_workspace_memberships_guild_verified_idx
  on public.studio_workspace_memberships (guild_id, last_verified_at desc);
alter table public.studio_workspace_memberships add column if not exists discord_role_names text[] not null default '{}';

alter table public.studio_workspace_roles enable row level security;
alter table public.studio_workspace_memberships enable row level security;
revoke all on table public.studio_workspace_roles from anon, authenticated;
revoke all on table public.studio_workspace_memberships from anon, authenticated;
grant all on table public.studio_workspace_roles to service_role;
grant all on table public.studio_workspace_memberships to service_role;

create table if not exists public.studio_workspace_announcements (
  id uuid primary key default gen_random_uuid(),
  guild_id text not null check (guild_id in ('1335338341847269426', '1279078049035321398')),
  title text not null check (length(trim(title)) between 1 and 160),
  body text not null check (length(trim(body)) between 1 and 6000),
  published boolean not null default true,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists studio_workspace_announcements_guild_created_idx
  on public.studio_workspace_announcements (guild_id, created_at desc);
alter table public.studio_workspace_announcements enable row level security;
revoke all on table public.studio_workspace_announcements from anon, authenticated;
grant all on table public.studio_workspace_announcements to service_role;
