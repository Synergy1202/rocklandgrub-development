-- Reservation approval workflow for Rockland Grub development.
-- New public requests are pending until an authenticated staff member approves them.
begin;

alter table public.reservations alter column status set default 'pending';

do $$
declare c record;
begin
  for c in
    select conname
    from pg_constraint
    where conrelid = 'public.reservations'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%status%'
  loop
    execute format('alter table public.reservations drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.reservations
  add constraint reservations_status_check
  check (status in ('pending','confirmed','seated','cancelled','no-show'));

update public.restaurant_config
set value = '35'
where key = 'total_capacity';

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
         coalesce(max(value) filter (where key='total_capacity'),'35')::integer,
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
     nullif(btrim(coalesce(p_email,'')),''),nullif(btrim(coalesce(p_special_requests,'')),''),'pending')
  returning id into v_id;

  return v_id;
end;
$$;

commit;
