-- Run once in Supabase SQL Editor after the admin account has been created.
-- Create the admin@web account through the normal signup flow first, using a strong private password.
-- This migration grants the admin role only to that exact email address.
create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    join auth.users u on u.id = p.id
    where p.id = auth.uid()
      and p.role = 'admin'
      and lower(coalesce(u.email, '')) = 'admin@web'
  );
$$;

revoke all on function public.is_platform_admin() from public, anon;
grant execute on function public.is_platform_admin() to authenticated;

drop policy if exists "Admins can read all player profiles" on public.profiles;
create policy "Admins can read all player profiles"
on public.profiles
for select
to authenticated
using (public.is_platform_admin());

update public.profiles p
set role = 'admin'
from auth.users u
where u.id = p.id
  and lower(coalesce(u.email, '')) = 'admin@web';

-- Never grant admin privileges from client-side signup metadata.
