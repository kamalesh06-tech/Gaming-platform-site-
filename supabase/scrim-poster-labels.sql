-- Public-facing scrim poster labels.
-- Exposes only the posting leader's gamer tag for challenges already listed in Arena.
create or replace function public.get_scrim_posters()
returns table (
  scrim_id uuid,
  leader_gamer_tag text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select sr.id, p.gamer_tag
  from public.scrim_requests sr
  join public.profiles p on p.id = sr.created_by
  where auth.uid() is not null;
$$;

revoke all on function public.get_scrim_posters() from public, anon;
grant execute on function public.get_scrim_posters() to authenticated;

notify pgrst, 'reload schema';
