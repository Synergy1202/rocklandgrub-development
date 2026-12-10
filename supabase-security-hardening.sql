-- Rockland Grub — Supabase security hardening
-- Run AFTER supabase-setup.sql in the DEVELOPMENT Supabase project's SQL Editor.
-- This migration is designed to remove the unsafe public reservation SELECT policy
-- and stop treating every authenticated account as restaurant staff.
-- It does NOT change the current restaurant settings (30 seats / 7:30 PM).
-- Those values remain pending owner confirmation against CC-4 (65 seats / 8:30 PM).

begin;

-- 1. Explicit staff allow-list. Auth users are NOT staff unless their UUID is listed.
create table if not exists public.restaurant_staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.restaurant_staff enable row level security;
revoke all on public.restaurant_staff from anon, authenticated;

create or replace function public.is_restaurant_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.restaurant_staff
    where user_id = auth.uid() and active = true
  );
$$;
revoke all on function public.is_restaurant_staff() from public, anon;
grant execute on function public.is_restaurant_staff() to authenticated;

-- 2. Remove every existing policy on these tables, including the unsafe
--    "Public slot availability read" and auth.role() = authenticated policies.
do $$
declare p record;
begin
  for p in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('reservations','catering_inquiries','restaurant_config')
  loop
    execute format('drop policy if exists %I on %I.%I',
      p.policyname, p.schemaname, p.tablename);
  end loop;
end $$;

alter table public.reservations enable row level security;
alter table public.catering_inquiries enable row level security;
alter table public.restaurant_config enable row level security;

-- Anonymous visitors can read public operating configuration only.
create policy "Public can read restaurant config"
  on public.restaurant_config for select to anon, authenticated
  using (true);
create policy "Staff can update restaurant config"
  on public.restaurant_config for update to authenticated
  using (public.is_restaurant_staff())
  with check (public.is_restaurant_staff());

-- Reservation records (including customer PII) are staff-only.
create policy "Staff can read reservations"
  on public.reservations for select to authenticated
  using (public.is_restaurant_staff());
create policy "Staff can update reservations"
  on public.reservations for update to authenticated
  using (public.is_restaurant_staff())
  with check (public.is_restaurant_staff());
create policy "Staff can delete reservations"
  on public.reservations for delete to authenticated
  using (public.is_restaurant_staff());

-- Catering form is currently paused. Keep public INSERT available for the
-- future form, but never public SELECT/UPDATE/DELETE.
create policy "Public can submit catering inquiries"
  on public.catering_inquiries for insert to anon, authenticated
  with check (true);
create policy "Staff can read catering inquiries"
  on public.catering_inquiries for select to authenticated
  using (public.is_restaurant_staff());
create policy "Staff can update catering inquiries"
  on public.catering_inquiries for update to authenticated
  using (public.is_restaurant_staff())
  with check (public.is_restaurant_staff());
create policy "Staff can delete catering inquiries"
  on public.catering_inquiries for delete to authenticated
  using (public.is_restaurant_staff());

-- Remove direct anonymous table access. Public availability and booking go
-- through narrowly scoped RPCs below; staff retain table access via RLS.
revoke all on public.reservations from anon;
grant select, update, delete on public.reservations to authenticated;
revoke all on public.catering_inquiries from anon;
grant insert on public.catering_inquiries to anon, authenticated;
grant select, update, delete on public.catering_inquiries to authenticated;
grant select on public.restaurant_config to anon, authenticated;
grant update on public.restaurant_config to authenticated;

-- The old two-column view is no longer needed; the new RPCs provide only
-- aggregate data and no longer expose individual catering rows.
revoke all on public.public_catering_blocks from anon, authenticated;
drop view if exists public.public_catering_blocks;

-- 3. Safe day summary: only aggregate seat counts, never reservation details.
create or replace function public.get_public_reservation_day_summary(
  p_start date,
  p_end date
)
returns table(booking_date date, reserved_seats bigint, catering_seats bigint)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if p_start is null or p_end is null or p_end < p_start or p_end > p_start + 60 then
    raise exception 'Invalid date range';
  end if;

  return query
  with reservation_totals as (
    select r.date as d, sum(r.party_size)::bigint as seats
    from public.reservations r
    where r.date between p_start and p_end
      and r.status not in ('cancelled','no-show')
    group by r.date
  ), catering_totals as (
    select c.event_date as d,
      sum(coalesce(c.seats_blocked,c.guest_count,0))::bigint as seats
    from public.catering_inquiries c
    where c.event_date between p_start and p_end
      and c.status = 'confirmed'
    group by c.event_date
  )
  select coalesce(a.d,b.d),
         coalesce(a.seats,0),
         coalesce(b.seats,0)
  from reservation_totals a
  full join catering_totals b on b.d = a.d;
end;
$$;
revoke all on function public.get_public_reservation_day_summary(date,date) from public;
grant execute on function public.get_public_reservation_day_summary(date,date) to anon, authenticated;

-- 4. Safe slot availability: returns one aggregate occupancy number per slot.
--    It never returns individual reservation rows, names, phone numbers or emails.
create or replace function public.get_public_reservation_slot_availability(p_date date)
returns table(slot_time time, occupied_seats integer)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_first time;
  v_last time;
  v_interval integer;
  v_duration integer;
  v_catering integer;
begin
  if p_date is null or p_date < (now() at time zone 'America/New_York')::date
     or p_date > (now() at time zone 'America/New_York')::date + 60 then
    raise exception 'Date is outside the booking window';
  end if;

  select coalesce(max(value) filter (where key='first_slot'),'12:00')::time,
         coalesce(max(value) filter (where key='last_slot'),'19:30')::time,
         coalesce(max(value) filter (where key='slot_interval_minutes'),'30')::integer,
         coalesce(max(value) filter (where key='dining_duration_minutes'),'90')::integer
  into v_first,v_last,v_interval,v_duration
  from public.restaurant_config;

  select coalesce(sum(coalesce(seats_blocked,guest_count,0)),0)::integer
  into v_catering
  from public.catering_inquiries
  where event_date=p_date and status='confirmed';

  return query
  select s.slot_at::time,
    (coalesce(sum(r.party_size),0)::integer + v_catering)::integer
  from generate_series(
    p_date + v_first,
    p_date + v_last,
    make_interval(mins => v_interval)
  ) as s(slot_at)
  left join public.reservations r
    on r.date=p_date
   and r.status not in ('cancelled','no-show')
   and r.time_slot <= s.slot_at::time
   and r.time_slot + make_interval(mins => greatest(v_duration-v_interval,0)) >= s.slot_at::time
  group by s.slot_at
  order by s.slot_at;
end;
$$;
revoke all on function public.get_public_reservation_slot_availability(date) from public;
grant execute on function public.get_public_reservation_slot_availability(date) to anon, authenticated;

-- 5. Atomic public booking RPC. The per-date advisory lock prevents two
--    simultaneous requests from both taking the last seats.
create or replace function public.create_public_reservation(
  p_date date,
  p_time_slot time,
  p_party_size integer,
  p_name text,
  p_phone text,
  p_email text default null,
  p_special_requests text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_first time;
  v_last time;
  v_interval integer;
  v_duration integer;
  v_capacity integer;
  v_open_days integer[];
  v_catering integer;
  v_target timestamp;
  v_occupied integer;
  v_id uuid;
begin
  if p_date is null or p_date < (now() at time zone 'America/New_York')::date
     or p_date > (now() at time zone 'America/New_York')::date + 60 then
    raise exception 'Date is outside the booking window';
  end if;
  if p_party_size is null or p_party_size < 1 or p_party_size > 10 then
    raise exception 'Party size must be between 1 and 10';
  end if;
  if length(btrim(coalesce(p_name,''))) < 2 or length(btrim(p_name)) > 100 then
    raise exception 'Enter a valid name';
  end if;
  if length(regexp_replace(coalesce(p_phone,''),'[^0-9]','','g')) not between 7 and 15 then
    raise exception 'Enter a valid phone number';
  end if;
  if length(coalesce(p_email,'')) > 254
     or (coalesce(p_email,'') <> '' and p_email !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$') then
    raise exception 'Enter a valid email address';
  end if;
  if length(coalesce(p_special_requests,'')) > 1000 then
    raise exception 'Special requests are too long';
  end if;

  select coalesce(max(value) filter (where key='first_slot'),'12:00')::time,
         coalesce(max(value) filter (where key='last_slot'),'19:30')::time,
         coalesce(max(value) filter (where key='slot_interval_minutes'),'30')::integer,
         coalesce(max(value) filter (where key='dining_duration_minutes'),'90')::integer,
         coalesce(max(value) filter (where key='total_capacity'),'30')::integer,
         string_to_array(coalesce(max(value) filter (where key='open_days'),'2,3,4,5,6'),',')::integer[]
  into v_first,v_last,v_interval,v_duration,v_capacity,v_open_days
  from public.restaurant_config;

  if extract(isodow from p_date)::integer <> all(v_open_days) then
    raise exception 'Restaurant is closed on that day';
  end if;
  if p_time_slot < v_first or p_time_slot > v_last
     or mod(extract(epoch from (p_time_slot-v_first))::integer/60,v_interval) <> 0 then
    raise exception 'Invalid reservation time';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_date::text));

  select coalesce(sum(coalesce(seats_blocked,guest_count,0)),0)::integer
  into v_catering
  from public.catering_inquiries
  where event_date=p_date and status='confirmed';

  -- Check every half-hour segment occupied by this new reservation.
  for v_target in
    select generate_series(
      p_date + p_time_slot,
      p_date + p_time_slot + make_interval(mins => greatest(v_duration-v_interval,0)),
      make_interval(mins => v_interval)
    )
  loop
    select coalesce(sum(r.party_size),0)::integer
    into v_occupied
    from public.reservations r
    where r.date=p_date
      and r.status not in ('cancelled','no-show')
      and r.time_slot <= v_target::time
      and r.time_slot + make_interval(mins => greatest(v_duration-v_interval,0)) >= v_target::time;

    if v_occupied + v_catering + p_party_size > v_capacity then
      raise exception 'That time has just filled up. Please choose another slot.';
    end if;
  end loop;

  insert into public.reservations
    (date,time_slot,party_size,name,phone,email,special_requests,status)
  values
    (p_date,p_time_slot,p_party_size,btrim(p_name),btrim(p_phone),
     nullif(btrim(coalesce(p_email,'')),''),nullif(btrim(coalesce(p_special_requests,'')),''),'confirmed')
  returning id into v_id;

  return v_id;
end;
$$;
revoke all on function public.create_public_reservation(date,time,integer,text,text,text,text) from public;
grant execute on function public.create_public_reservation(date,time,integer,text,text,text,text) to anon, authenticated;

commit;

-- STAFF SETUP (run separately after creating each staff Auth user):
-- insert into public.restaurant_staff(user_id) values ('AUTH-USER-UUID-HERE');
-- Disable public signups in Supabase Auth → Providers → Email.
-- Only UUIDs explicitly added to restaurant_staff can access the admin data.
