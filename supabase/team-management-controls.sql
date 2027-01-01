-- Leader-only team editing and deletion for Porkalam.
-- Existing teams are not changed by this migration.

create or replace function public.update_team_details(
  p_team_id uuid,
  p_name text,
  p_game text,
  p_description text default '',
  p_visibility text default 'open'
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_name text := trim(coalesce(p_name, ''));
begin
  if v_user_id is null then raise exception 'You must be logged in.'; end if;
  if not exists (select 1 from public.teams t where t.id = p_team_id and t.leader_id = v_user_id) then
    raise exception 'Only this team leader can update team details.';
  end if;
  if char_length(v_name) not between 3 and 32 then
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
  perform pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));
  if exists (
    select 1 from public.teams t
    where t.leader_id = v_user_id
      and t.id <> p_team_id
      and lower(trim(t.name)) = lower(v_name)
  ) then
    raise exception 'You already own another team with this name.';
  end if;
  update public.teams
  set name = v_name,
      game = trim(p_game),
      description = coalesce(trim(p_description), ''),
      visibility = p_visibility
  where id = p_team_id and leader_id = v_user_id;
end;
$$;

create or replace function public.delete_team(p_team_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then raise exception 'You must be logged in.'; end if;
  delete from public.teams
  where id = p_team_id and leader_id = auth.uid();
  if not found then
    raise exception 'Only the team leader can delete this team, or the team no longer exists.';
  end if;
end;
$$;

revoke all on function public.update_team_details(uuid, text, text, text, text) from public;
revoke all on function public.delete_team(uuid) from public;
grant execute on function public.update_team_details(uuid, text, text, text, text) to authenticated;
grant execute on function public.delete_team(uuid) to authenticated;

notify pgrst, 'reload schema';
