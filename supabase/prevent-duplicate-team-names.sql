-- Prevent the same leader from creating duplicate team names.
-- Existing teams are preserved; this migration does not delete or rename any team.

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
  v_name text := trim(coalesce(p_name, ''));
begin
  if v_user_id is null then
    raise exception 'You must be logged in to create a team.';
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

  -- Serialize team creation per leader to prevent simultaneous duplicate submissions.
  perform pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));

  if exists (
    select 1
    from public.teams t
    where t.leader_id = v_user_id
      and lower(trim(t.name)) = lower(v_name)
  ) then
    raise exception 'You already created a team with this name. Open your existing team instead.';
  end if;

  loop
    v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    exit when not exists (
      select 1 from public.teams t where t.join_code = v_code
    );
  end loop;

  insert into public.teams(name, game, description, join_code, visibility, leader_id)
  values (v_name, trim(p_game), coalesce(trim(p_description), ''), v_code, p_visibility, v_user_id)
  returning id into v_team_id;

  insert into public.team_members(team_id, user_id, role)
  values (v_team_id, v_user_id, 'leader');

  return query select v_team_id, v_code;
end;
$$;

revoke all on function public.create_team(text, text, text, text) from public;
grant execute on function public.create_team(text, text, text, text) to authenticated;

notify pgrst, 'reload schema';
