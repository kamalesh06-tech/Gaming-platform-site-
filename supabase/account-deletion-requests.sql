-- Account deletion request workflow.
-- This records a user's request for an administrator to review.
-- It does NOT delete the account automatically.

create table if not exists public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  gamer_tag text not null,
  email text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid
);

create unique index if not exists one_pending_deletion_request_per_user
  on public.account_deletion_requests (user_id)
  where status = 'pending';

alter table public.account_deletion_requests enable row level security;

drop policy if exists "Players can submit own deletion request"
  on public.account_deletion_requests;
create policy "Players can submit own deletion request"
  on public.account_deletion_requests
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Players and admins can read deletion requests"
  on public.account_deletion_requests;
create policy "Players and admins can read deletion requests"
  on public.account_deletion_requests
  for select to authenticated
  using (auth.uid() = user_id or public.is_admin());

grant select, insert on public.account_deletion_requests to authenticated;
