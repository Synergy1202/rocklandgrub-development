-- Owner-controlled staff management for Rockland Grub.
-- Apply after 20261210000100_security_hardening.sql in DEVELOPMENT Supabase only.

begin;

alter table public.restaurant_staff
  add column if not exists role text not null default 'staff'
  check (role in ('owner','staff'));

create or replace function public.is_restaurant_owner()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.restaurant_staff
    where user_id = auth.uid() and active = true and role = 'owner'
  );
$$;
revoke all on function public.is_restaurant_owner() from public, anon;
grant execute on function public.is_restaurant_owner() to authenticated;

create or replace function public.is_restaurant_staff()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.restaurant_staff
    where user_id = auth.uid() and active = true
  );
$$;
revoke all on function public.is_restaurant_staff() from public, anon;
grant execute on function public.is_restaurant_staff() to authenticated;

-- Staff cannot inspect or modify the access roster directly.
alter table public.restaurant_staff enable row level security;
revoke all on public.restaurant_staff from anon, authenticated;

commit;

-- HANDOVER ONLY: after creating the owner's Auth user, insert their UUID:
-- insert into public.restaurant_staff(user_id, role, active)
-- values ('OWNER-AUTH-USER-UUID', 'owner', true);
