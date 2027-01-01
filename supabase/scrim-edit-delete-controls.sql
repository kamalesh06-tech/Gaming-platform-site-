-- Secure edit/delete controls for team scrim challenges.
-- Only the original team leader can edit or delete their own OPEN challenge.
-- Accepted or cancelled challenges remain locked.

drop policy if exists "Players can delete own scrim requests" on public.scrim_requests;
drop policy if exists "Team leaders can delete own open scrim requests" on public.scrim_requests;
create policy "Team leaders can delete own open scrim requests"
on public.scrim_requests
for delete
to authenticated
using (
  auth.uid() = created_by
  and status = 'open'
  and public.is_team_leader(team_id)
);

drop policy if exists "Team leaders can update own open scrim requests" on public.scrim_requests;
create policy "Team leaders can update own open scrim requests"
on public.scrim_requests
for update
to authenticated
using (
  auth.uid() = created_by
  and status = 'open'
  and public.is_team_leader(team_id)
)
with check (
  auth.uid() = created_by
  and status = 'open'
  and public.is_team_leader(team_id)
);

-- Only challenge details are editable. Ownership, teams and status cannot be
-- changed directly by the client; accepting remains controlled by its RPC.
grant update (game, mode, starts_at, skill_level, notes)
on public.scrim_requests to authenticated;

notify pgrst, 'reload schema';
