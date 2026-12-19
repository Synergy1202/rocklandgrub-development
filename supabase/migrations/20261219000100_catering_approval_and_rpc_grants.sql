-- Standardize catering requests on the staff approval workflow and restrict RPC grants.
begin;
alter table public.catering_inquiries drop constraint if exists catering_inquiries_status_check;
update public.catering_inquiries set status='pending' where status='new';
alter table public.catering_inquiries alter column status set default 'pending';
alter table public.catering_inquiries add constraint catering_inquiries_status_check
  check (status = any (array['pending','contacted','confirmed','declined','completed']));

revoke all on function public.create_public_reservation(date,time,integer,text,text,text,text) from public;
grant execute on function public.create_public_reservation(date,time,integer,text,text,text,text) to anon, authenticated;
revoke all on function public.get_public_reservation_day_summary(date,date) from public;
grant execute on function public.get_public_reservation_day_summary(date,date) to anon, authenticated;
revoke all on function public.get_public_reservation_slot_availability(date) from public;
grant execute on function public.get_public_reservation_slot_availability(date) to anon, authenticated;
revoke all on function public.is_restaurant_owner() from public;
grant execute on function public.is_restaurant_owner() to authenticated;
revoke all on function public.is_restaurant_staff() from public;
grant execute on function public.is_restaurant_staff() to authenticated;
commit;
