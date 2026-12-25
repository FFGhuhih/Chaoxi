create table if not exists public.studio_user_roles (
  user_id uuid not null references public.studio_profiles(user_id) on delete cascade,
  role_key text not null check (role_key in ('developer', 'chief_admin', 'admin', 'tester')),
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, role_key)
);

insert into public.studio_user_roles (user_id, role_key)
select user_id, 'admin'
from public.studio_profiles
where role = 'admin'
on conflict (user_id, role_key) do nothing;

create index if not exists studio_user_roles_role_user_idx
  on public.studio_user_roles (role_key, user_id);

alter table public.studio_user_roles enable row level security;
revoke all on table public.studio_user_roles from anon, authenticated;
grant all on table public.studio_user_roles to service_role;

create table if not exists public.studio_site_settings (
  setting_key text primary key check (setting_key = 'global'),
  maintenance_enabled boolean not null default false,
  maintenance_reason text not null default '',
  opens_at timestamptz,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.studio_site_settings (setting_key)
values ('global')
on conflict (setting_key) do nothing;

alter table public.studio_site_settings enable row level security;
revoke all on table public.studio_site_settings from anon, authenticated;
grant all on table public.studio_site_settings to service_role;
