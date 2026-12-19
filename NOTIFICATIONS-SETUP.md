# Rockland Grub — development email notifications

All configuration below belongs to the DEVELOPMENT Supabase project and Vercel Preview environment only.

## Reservation approval flow

1. A guest submits a reservation. The row is created with status `pending` and counts against availability to prevent overbooking.
2. Supabase INSERT webhook calls `/api/notifications`. The owner/manager receives a "needs approval" email. The guest is not told the reservation is confirmed.
3. Staff review the request in `/admin`. Changing status to `confirmed` approves it; changing status to `cancelled` declines it.
4. Supabase UPDATE webhook calls the same endpoint. The guest receives the appropriate approval or decline email.

## Vercel Preview environment variables

Set these on Preview only, then redeploy:
- `SUPABASE_URL` — development Supabase URL.
- `SUPABASE_ANON_KEY` — development publishable/anon key.
- `SUPABASE_SERVICE_ROLE_KEY` — development service-role secret, server-side only; never place it in browser code or chat.
- `SUPABASE_WEBHOOK_SECRET` — long random secret shared with Supabase Database Webhooks.
- `RESEND_API_KEY` — Resend API key.
- `NOTIFICATION_FROM_EMAIL` — sender address on a domain verified in Resend.
- `OWNER_NOTIFICATION_EMAIL` — owner/manager inbox for requests and catering alerts.

## Development Supabase Database Webhooks

Create these webhooks in the development project. Method POST, URL the stable Preview branch alias plus `/api/notifications`, header `x-rockland-webhook-secret: <same secret>`.

1. `public.reservations` — INSERT
2. `public.reservations` — UPDATE
3. `public.catering_inquiries` — INSERT

For UPDATE, enable the old and new row payloads so the endpoint can detect the transition from pending to confirmed/cancelled. Do not enable production webhooks yet.

## Verification

- Submit a test reservation with a test email address. Confirm it appears as Pending approval in the admin dashboard and the owner receives a request alert.
- Approve it. Confirm the status changes to Confirmed and the guest receives the confirmation email.
- Decline a second test request. Confirm the guest receives the decline email.
- Submit a catering test inquiry and confirm both owner alert and guest receipt.
- Confirm the reservation test data is in the development project only.
