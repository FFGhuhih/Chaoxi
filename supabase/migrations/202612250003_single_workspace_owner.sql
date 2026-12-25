-- Keep one workspace owner per guild. If older data contains multiple owners,
-- keep the most recently granted owner and downgrade the others to workspace admins.
with ranked_owners as (
  select
    guild_id,
    user_id,
    row_number() over (
      partition by guild_id
      order by created_at desc, user_id desc
    ) as owner_rank
  from public.studio_workspace_roles
  where role = 'owner'
)
update public.studio_workspace_roles as roles
set role = 'admin'
from ranked_owners
where ranked_owners.guild_id = roles.guild_id
  and ranked_owners.user_id = roles.user_id
  and ranked_owners.owner_rank > 1;

create unique index if not exists studio_workspace_roles_one_owner_per_guild_idx
  on public.studio_workspace_roles (guild_id)
  where role = 'owner';
