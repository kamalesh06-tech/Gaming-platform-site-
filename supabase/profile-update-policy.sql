-- Run once in Supabase SQL Editor to allow a signed-in player to edit their own profile.
drop policy if exists "Players can update own profile" on public.profiles;
create policy "Players can update own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);
grant update (gamer_tag, phone_number, age) on public.profiles to authenticated;
