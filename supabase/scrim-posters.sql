-- Public attribution for team scrim challenge cards.
-- Exposes only the poster's Gamer ID, never email, phone, or other profile data.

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
  select
    sr.id as scrim_id,
    coalesce(nullif(trim(p.gamer_tag), ''), 'Unknown leader') as leader_gamer_tag
  from public.scrim_requests sr
  left join public.profiles p
    on p.id = sr.created_by
  where auth.uid() is not null;
$$;

alter function public.get_scrim_posters() owner to postgres;
revoke all on function public.get_scrim_posters() from public, anon;
grant execute on function public.get_scrim_posters() to authenticated;

notify pgrst, 'reload schema';
