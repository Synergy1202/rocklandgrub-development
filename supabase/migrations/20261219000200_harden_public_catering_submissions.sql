-- Keep public catering submissions in the staff approval queue.
-- Align public RPC grants with the deployed database hardening.
begin;

drop policy if exists "Public can submit catering inquiries" on public.catering_inquiries;
create policy "Public can submit pending catering inquiries"
on public.catering_inquiries
for insert
to anon, authenticated
with check (status = 'pending');

revoke execute on function public.create_public_reservation(date,time,integer,text,text,text,text) from authenticated;
revoke execute on function public.get_public_reservation_day_summary(date,date) from authenticated;
revoke execute on function public.get_public_reservation_slot_availability(date) from authenticated;

grant execute on function public.create_public_reservation(date,time,integer,text,text,text,text) to anon;
grant execute on function public.get_public_reservation_day_summary(date,date) to anon;
grant execute on function public.get_public_reservation_slot_availability(date) to anon;

commit;
