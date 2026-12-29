# Rockland Grub — development email notifications

All configuration below belongs to the DEVELOPMENT Supabase project and the rocklandgrub-development Vercel project only. The stable test URL is https://rocklandgrub-development.vercel.app. Vercel calls this development project’s main-branch deployment the Production environment; do not confuse it with the client’s actual production website.

## Reservation approval flow

1. A guest submits a reservation. The row is created with status `pending` and counts against availability to prevent overbooking.
2. The staff dashboard receives the new row through Supabase Realtime and displays its in-dashboard alert, badge, sound, and browser notification when supported. No owner/manager email is sent. The guest is not told the reservation is confirmed.
3. Staff review the request in `/admin`. Changing status to `confirmed` approves it; changing status to `cancelled` declines it.
4. Supabase UPDATE webhook calls the same endpoint. The guest receives the appropriate approval or decline email.

## Apply the database change first

In the DEVELOPMENT Supabase project, open **SQL Editor**, open the repository migration [`20261219000000_staff_approval_reservations.sql`](https://github.com/Synergy1202/rocklandgrub-development/blob/launch/readiness-notifications/supabase/migrations/20261219000000_staff_approval_reservations.sql), copy the full SQL into a new query, and run it. It changes new reservation requests to `pending`, preserves existing records, keeps pending requests in availability calculations, and sets the capacity seed/fallback to 35. Verify `restaurant_config.total_capacity` is 35 before testing.

## Vercel development project environment variables

Set these on the development project’s Production target for the stable test URL (and Preview only if testing preview branches), then redeploy:
- `SUPABASE_URL` — development Supabase URL.
- `SUPABASE_ANON_KEY` — development publishable/anon key.
- `SUPABASE_SERVICE_ROLE_KEY` — development service-role secret, server-side only; never place it in browser code or chat. This is required for owner-managed staff invitations.
- `SUPABASE_WEBHOOK_SECRET` — long random secret shared with Supabase Database Webhooks.
- `RESEND_API_KEY` — Resend API key. This must be supplied before customer decision emails can actually send.
- `NOTIFICATION_FROM_EMAIL` — sender address on a domain verified in Resend.

## Development Supabase Database Webhooks

Create only these UPDATE webhooks in the development project. Method POST, URL `https://rocklandgrub-development.vercel.app/api/notifications`, header `x-rockland-webhook-secret: <same secret>`.

1. `public.reservations` — UPDATE
2. `public.catering_inquiries` — UPDATE

For UPDATE webhooks, enable the old and new row payloads so the endpoint can detect transitions from `pending` to `confirmed` or `cancelled` (reservations) / `declined` (catering). Do not send a customer decision email for `contacted` or `completed`. INSERT webhooks are not needed: new requests are surfaced through the staff dashboard's Supabase Realtime subscriptions. Do not enable production webhooks yet.

## Verification

- Submit a test reservation with a test email address. Confirm it appears as Pending approval in the admin dashboard and staff receive the dashboard alert. No email should be sent.
- Approve it. Confirm the status changes to Confirmed and the guest receives the confirmation email.
- Decline a second test request. Confirm the guest receives the decline email.
- Submit a catering test inquiry. Confirm it appears as Pending and staff receive the dashboard alert; the customer should not receive an email yet.
- Approve one catering inquiry and decline another. Confirm each customer receives the matching decision email.
- Confirm the reservation test data is in the development project only.

## Controlled provider smoke test

The isolated script `scripts/resend-smoke.cjs` exercises the real notification handler and Resend API with a synthetic approved reservation and a Resend simulated-delivery address. It creates no customer booking and is not part of normal builds. On 2026-12-29 Vercel reported HTTP 200, provider status accepted and a message ID. This confirms provider acceptance, not human-inbox receipt or actual Supabase webhook execution. Use a separately authorized developer inbox and verify development database isolation before a complete reservation/catering test.

A separate explicitly authorized inbox test was also accepted by Resend (HTTP 200). The sending key returned HTTP 401 for the delivery-status lookup; confirmed inbox receipt must come from the recipient or the Resend workspace owning the key. The temporary recipient environment variable was disabled and automatic test execution removed after the single send. The script’s `--real-recipient` mode must only be used with a separately authorized test recipient.
