create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  gamer_tag text not null unique check (char_length(gamer_tag) between 3 and 24),
  phone_number text not null,
  age integer not null check (age >= 13 and age <= 120),
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "Players can read own profile" on public.profiles;
create policy "Players can read own profile" on public.profiles
for select to authenticated using (auth.uid() = id);
drop policy if exists "Players can insert own profile" on public.profiles;
create or replace function public.handle_new_gaming_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, gamer_tag, phone_number, age, role)
  values (new.id, trim(new.raw_user_meta_data ->> 'gamer_tag'),
    trim(new.raw_user_meta_data ->> 'phone_number'),
    (new.raw_user_meta_data ->> 'age')::integer, 'user');
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_gaming_profile on auth.users;
create trigger on_auth_user_created_gaming_profile after insert on auth.users
for each row execute procedure public.handle_new_gaming_user();
-- Assign admin role only through trusted SQL in Supabase. Never from the signup form.

-- Explicit Data API permission because automatic grants were disabled.
grant select on table public.profiles to authenticated;

-- Private Gamer ID lookup. Only the server-side Edge Function can execute this.
create or replace function public.lookup_gamer_tag_email(p_gamer_tag text)
returns text
language sql
security definer
set search_path = ''
as $$
  select u.email
  from auth.users u
  join public.profiles p on p.id = u.id
  where lower(p.gamer_tag) = lower(trim(p_gamer_tag))
  limit 1;
$$;
revoke all on function public.lookup_gamer_tag_email(text) from public, anon, authenticated;
grant execute on function public.lookup_gamer_tag_email(text) to service_role;

-- Admin-only profile directory access. This helper avoids recursive RLS checks.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

alter function public.is_admin() owner to postgres;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "Admins can read all profiles" on public.profiles;
create policy "Admins can read all profiles"
on public.profiles
for select
to authenticated
using (public.is_admin());
