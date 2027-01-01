-- Arena community features: external events and player-led scrim requests
create table if not exists public.arena_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  game text not null,
  organizer text not null,
  starts_at timestamptz not null,
  registration_url text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.scrim_requests (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles(id) on delete cascade,
  game text not null,
  mode text not null check (mode in ('Solo','Duo','Squad')),
  starts_at timestamptz not null,
  skill_level text not null default 'Any level',
  notes text not null default '' check (char_length(notes) <= 300),
  created_at timestamptz not null default now()
);

alter table public.arena_events enable row level security;
alter table public.scrim_requests enable row level security;

drop policy if exists "Anyone signed in can view arena events" on public.arena_events;
create policy "Anyone signed in can view arena events" on public.arena_events
for select to authenticated using (true);

drop policy if exists "Admins can manage arena events" on public.arena_events;
create policy "Admins can manage arena events" on public.arena_events
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "Players can view scrim requests" on public.scrim_requests;
create policy "Players can view scrim requests" on public.scrim_requests
for select to authenticated using (true);

drop policy if exists "Players can post own scrim requests" on public.scrim_requests;
create policy "Players can post own scrim requests" on public.scrim_requests
for insert to authenticated with check (auth.uid() = created_by);

drop policy if exists "Players can delete own scrim requests" on public.scrim_requests;
create policy "Players can delete own scrim requests" on public.scrim_requests
for delete to authenticated using (auth.uid() = created_by);

grant select on public.arena_events, public.scrim_requests to authenticated;
grant insert, delete on public.scrim_requests to authenticated;
grant insert, update, delete on public.arena_events to authenticated;

-- Refresh PostgREST so the new tables are visible to the app immediately.
notify pgrst, 'reload schema';
