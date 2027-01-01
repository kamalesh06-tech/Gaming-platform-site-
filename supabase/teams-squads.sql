-- Porkalam Teams & Squads
-- Safe additive migration: does not modify Arena events or scrim requests.

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 3 and 32),
  game text not null,
  description text not null default '' check (char_length(description) <= 300),
  join_code text not null unique,
  visibility text not null default 'open' check (visibility in ('open', 'invite_only')),
  leader_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.team_members (
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('leader', 'member')),
  joined_at timestamptz not null default now(),
  primary key (team_id, user_id)
);

create index if not exists teams_leader_id_idx on public.teams(leader_id);
create index if not exists team_members_user_id_idx on public.team_members(user_id);

alter table public.teams enable row level security;
alter table public.team_members enable row level security;

-- SECURITY DEFINER helpers avoid recursive RLS checks between teams and members.
create or replace function public.is_team_member(p_team_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.team_members tm
    where tm.team_id = p_team_id and tm.user_id = auth.uid()
  );
$$;

create or replace function public.is_team_leader(p_team_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.teams t
    where t.id = p_team_id and t.leader_id = auth.uid()
  );
$$;

drop policy if exists "Signed-in players can view open teams or their teams" on public.teams;
create policy "Signed-in players can view open teams or their teams"
on public.teams for select to authenticated
using (visibility = 'open' or leader_id = auth.uid() or public.is_team_member(id));

drop policy if exists "Players can view members of visible teams" on public.team_members;
create policy "Players can view members of visible teams"
on public.team_members for select to authenticated
using (
  public.is_team_member(team_id)
  or exists (
    select 1 from public.teams t
    where t.id = team_id and t.visibility = 'open'
  )
);

-- All writes go through these checked RPCs; clients cannot directly change membership.
revoke all on public.teams from anon, authenticated;
revoke all on public.team_members from anon, authenticated;
grant select on public.teams, public.team_members to authenticated;

create or replace function public.create_team(
  p_name text,
  p_game text,
  p_description text default '',
  p_visibility text default 'open'
)
returns table(team_id uuid, team_code text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_team_id uuid;
  v_code text;
begin
  if v_user_id is null then raise exception 'You must be logged in to create a team.'; end if;
  if p_name is null or char_length(trim(p_name)) not between 3 and 32 then
    raise exception 'Team name must be between 3 and 32 characters.';
  end if;
  if p_game is null or char_length(trim(p_game)) = 0 or char_length(trim(p_game)) > 40 then
    raise exception 'Choose a valid game.';
  end if;
  if coalesce(char_length(p_description), 0) > 300 then
    raise exception 'Description must be 300 characters or fewer.';
  end if;
  if p_visibility not in ('open', 'invite_only') then
    raise exception 'Choose a valid team visibility.';
  end if;

  loop
    v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    exit when not exists (select 1 from public.teams t where t.join_code = v_code);
  end loop;

  insert into public.teams(name, game, description, join_code, visibility, leader_id)
  values (trim(p_name), trim(p_game), coalesce(trim(p_description), ''), v_code, p_visibility, v_user_id)
  returning id into v_team_id;

  insert into public.team_members(team_id, user_id, role)
  values (v_team_id, v_user_id, 'leader');

  return query select v_team_id, v_code;
end;
$$;

create or replace function public.join_team_by_code(p_code text)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_team_id uuid;
begin
  if v_user_id is null then raise exception 'You must be logged in to join a team.'; end if;
  select t.id into v_team_id
  from public.teams t
  where t.join_code = upper(trim(coalesce(p_code, '')));
  if v_team_id is null then raise exception 'Team code not found.'; end if;
  if exists (
    select 1 from public.team_members tm
    where tm.team_id = v_team_id and tm.user_id = v_user_id
  ) then raise exception 'You are already a member of this team.'; end if;

  insert into public.team_members(team_id, user_id, role)
  values (v_team_id, v_user_id, 'member');
  return v_team_id;
end;
$$;

create or replace function public.leave_team(p_team_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then raise exception 'You must be logged in.'; end if;
  if public.is_team_leader(p_team_id) then
    raise exception 'The team leader cannot leave. Transfer leadership or delete the team first.';
  end if;
  delete from public.team_members
  where team_id = p_team_id and user_id = auth.uid();
  if not found then raise exception 'You are not a member of this team.'; end if;
end;
$$;

create or replace function public.remove_team_member(p_team_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null or not public.is_team_leader(p_team_id) then
    raise exception 'Only the team leader can remove members.';
  end if;
  if p_user_id = auth.uid() then
    raise exception 'The team leader cannot remove themselves.';
  end if;
  delete from public.team_members
  where team_id = p_team_id and user_id = p_user_id and role = 'member';
  if not found then raise exception 'Team member not found.'; end if;
end;
$$;

revoke all on function public.is_team_member(uuid) from public;
revoke all on function public.is_team_leader(uuid) from public;
revoke all on function public.create_team(text, text, text, text) from public;
revoke all on function public.join_team_by_code(text) from public;
revoke all on function public.leave_team(uuid) from public;
revoke all on function public.remove_team_member(uuid, uuid) from public;

grant execute on function public.is_team_member(uuid) to authenticated;
grant execute on function public.is_team_leader(uuid) to authenticated;
grant execute on function public.create_team(text, text, text, text) to authenticated;
grant execute on function public.join_team_by_code(text) to authenticated;
grant execute on function public.leave_team(uuid) to authenticated;
grant execute on function public.remove_team_member(uuid, uuid) to authenticated;

notify pgrst, 'reload schema';
