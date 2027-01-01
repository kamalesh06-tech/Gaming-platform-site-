-- Private in-game room details for accepted team scrims.
-- Apply this migration in the Supabase SQL Editor before deploying the frontend.

create table if not exists public.scrim_room_details (
  scrim_id uuid primary key references public.scrim_requests(id) on delete cascade,
  room_id text not null,
  room_password text,
  server text,
  map_name text,
  host_team_id uuid not null references public.teams(id) on delete cascade,
  updated_by uuid not null references auth.users(id),
  updated_at timestamptz not null default now()
);

alter table public.scrim_room_details enable row level security;

create or replace function public.can_view_scrim_room(p_scrim_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.scrim_requests sr
    where sr.id = p_scrim_id
      and sr.status = 'accepted'
      and (
        exists (
          select 1 from public.team_members tm
          where tm.user_id = auth.uid()
            and tm.team_id in (sr.team_id, sr.opponent_team_id)
        )
        or exists (
          select 1 from public.teams t
          where t.id in (sr.team_id, sr.opponent_team_id)
            and t.leader_id = auth.uid()
        )
      )
  );
$$;

drop policy if exists "Matched team members can view room details" on public.scrim_room_details;
create policy "Matched team members can view room details"
on public.scrim_room_details
for select to authenticated
using (public.can_view_scrim_room(scrim_id));

revoke all on public.scrim_room_details from anon, authenticated;
grant select on public.scrim_room_details to authenticated;

create or replace function public.upsert_scrim_room_details(
  p_scrim_id uuid,
  p_room_id text,
  p_room_password text default null,
  p_server text default null,
  p_map_name text default null,
  p_host_team_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_scrim public.scrim_requests%rowtype;
begin
  if v_user_id is null then
    raise exception 'Please log in to share room details.';
  end if;

  select * into v_scrim
  from public.scrim_requests
  where id = p_scrim_id and status = 'accepted';

  if not found then
    raise exception 'Room details can only be shared for a confirmed match.';
  end if;

  if not exists (
    select 1 from public.teams t
    where t.id in (v_scrim.team_id, v_scrim.opponent_team_id)
      and t.leader_id = v_user_id
  ) then
    raise exception 'Only one of the two matched team leaders can share or update room details.';
  end if;

  if p_host_team_id is null
    or p_host_team_id not in (v_scrim.team_id, v_scrim.opponent_team_id) then
    raise exception 'Choose one of the two matched teams as the room host.';
  end if;

  if nullif(trim(p_room_id), '') is null or length(trim(p_room_id)) > 80 then
    raise exception 'Enter a valid room ID (up to 80 characters).';
  end if;
  if p_room_password is not null and length(p_room_password) > 120 then
    raise exception 'Room password is too long.';
  end if;
  if p_server is not null and length(p_server) > 80 then
    raise exception 'Server name is too long.';
  end if;
  if p_map_name is not null and length(p_map_name) > 80 then
    raise exception 'Map name is too long.';
  end if;

  insert into public.scrim_room_details
    (scrim_id, room_id, room_password, server, map_name, host_team_id, updated_by, updated_at)
  values
    (p_scrim_id, trim(p_room_id), nullif(trim(p_room_password), ''),
     nullif(trim(p_server), ''), nullif(trim(p_map_name), ''),
     p_host_team_id, v_user_id, now())
  on conflict (scrim_id) do update
    set room_id = excluded.room_id,
        room_password = excluded.room_password,
        server = excluded.server,
        map_name = excluded.map_name,
        host_team_id = excluded.host_team_id,
        updated_by = excluded.updated_by,
        updated_at = now();
end;
$$;

revoke all on function public.can_view_scrim_room(uuid) from public;
grant execute on function public.can_view_scrim_room(uuid) to authenticated;
revoke all on function public.upsert_scrim_room_details(uuid, text, text, text, text, uuid) from public;
grant execute on function public.upsert_scrim_room_details(uuid, text, text, text, text, uuid) to authenticated;

notify pgrst, 'reload schema';
