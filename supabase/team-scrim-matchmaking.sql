-- Team-based scrim matchmaking (additive; preserves existing scrim requests)
alter table public.scrim_requests
  add column if not exists team_id uuid references public.teams(id) on delete cascade,
  add column if not exists opponent_team_id uuid references public.teams(id) on delete set null,
  add column if not exists status text not null default 'open',
  add column if not exists accepted_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'scrim_requests_status_check'
      and conrelid = 'public.scrim_requests'::regclass
  ) then
    alter table public.scrim_requests
      add constraint scrim_requests_status_check
      check (status in ('open','accepted','cancelled'));
  end if;
end $$;

create index if not exists scrim_requests_status_created_idx
  on public.scrim_requests(status, created_at desc);
create index if not exists scrim_requests_team_id_idx
  on public.scrim_requests(team_id);

-- Replace the earlier insert policy so only a team leader can post for that team.
drop policy if exists "Players can post own scrim requests" on public.scrim_requests;
drop policy if exists "Team leaders can post scrim requests" on public.scrim_requests;
create policy "Team leaders can post scrim requests"
on public.scrim_requests for insert to authenticated
with check (
  auth.uid() = created_by
  and team_id is not null
  and public.is_team_leader(team_id)
);

-- Only this checked RPC can accept a challenge; no direct table updates are granted.
create or replace function public.accept_scrim_request(
  p_scrim_id uuid,
  p_team_id uuid
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_request public.scrim_requests%rowtype;
  v_opponent public.teams%rowtype;
begin
  if v_user_id is null then raise exception 'Please log in to accept a scrim.'; end if;

  select * into v_opponent
  from public.teams
  where id = p_team_id and leader_id = v_user_id;

  if not found then
    raise exception 'Only the leader of the selected team can accept a challenge.';
  end if;

  select * into v_request
  from public.scrim_requests
  where id = p_scrim_id
  for update;

  if not found then raise exception 'This scrim challenge no longer exists.'; end if;
  if v_request.status <> 'open' then raise exception 'This challenge is no longer available.'; end if;
  if v_request.team_id = p_team_id then raise exception 'You cannot accept your own team challenge.'; end if;
  if lower(trim(v_request.game)) <> lower(trim(v_opponent.game)) then
    raise exception 'Your team must be registered for the same game to accept this challenge.';
  end if;

  update public.scrim_requests
  set opponent_team_id = p_team_id,
      status = 'accepted',
      accepted_at = now()
  where id = p_scrim_id and status = 'open';

  if not found then raise exception 'Another team has already accepted this challenge.'; end if;
end;
$$;

revoke all on function public.accept_scrim_request(uuid, uuid) from public;
grant execute on function public.accept_scrim_request(uuid, uuid) to authenticated;

notify pgrst, 'reload schema';
