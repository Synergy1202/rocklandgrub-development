# Rockland Grub — Email notifications (development handover)

This notification endpoint is server-side only. It sends an owner/admin email for every new reservation and catering inquiry, plus a receipt/confirmation email to the guest when an email address was supplied.

## 1. Vercel Preview environment variables

Add these to the `rocklandgrub-development` Vercel project under **Preview** only:

- `SUPABASE_WEBHOOK_SECRET` — a long random secret shared with the Supabase Database Webhooks.
- `RESEND_API_KEY` — Resend API key. Keep it server-side.
- `NOTIFICATION_FROM_EMAIL` — a sender address on a domain verified in Resend, e.g. `Rockland Grub <notifications@your-verified-domain>`.
- `OWNER_NOTIFICATION_EMAIL` — the restaurant owner's/manager's inbox for new booking and catering alerts.

The existing owner/staff endpoint also requires these Preview variables:

- `SUPABASE_URL` — the development Supabase project URL.
- `SUPABASE_ANON_KEY` — the development publishable/anon key.
- `SUPABASE_SERVICE_ROLE_KEY` — the development service-role secret. Server-side only; never put it in HTML or browser JavaScript.

Do not copy production credentials into Preview. Redeploy the Preview environment after adding variables.

## 2. Supabase Database Webhooks

In the DEVELOPMENT Supabase project, open **Database → Webhooks** and create two HTTP webhooks:

### New reservation
- Table: `public.reservations`
- Event: `INSERT`
- Method: `POST`
- URL: the stable Vercel Preview branch URL followed by `/api/notifications`
- Header: `x-rockland-webhook-secret: <same value as SUPABASE_WEBHOOK_SECRET>`

### New catering inquiry
- Table: `public.catering_inquiries`
- Event: `INSERT`
- Method: `POST`
- URL and header: same as above.

Use the branch alias URL rather than a one-off deployment URL so the webhook remains valid after future Preview deployments. Keep these webhooks in the development project until the owner approves a production launch.

## 3. Delivery behavior

- Owner notification: every new reservation and catering inquiry.
- Guest email: reservation confirmation details when the guest supplied an email; catering inquiry receipt when an email was supplied.
- Email delivery uses Resend. The sender domain must be verified with Resend before messages can be delivered.
- The admin dashboard's in-browser chime, unread badges, realtime updates, and browser notifications are separate from email delivery. Browser notifications require the admin to be signed in and grant browser permission.
- Supabase Auth staff invitations are separate again; configure Supabase Auth SMTP if the owner wants branded invitation emails.

## 4. Safe verification checklist

1. Confirm the Preview environment has the variables above and redeploy.
2. Confirm both Database Webhooks are enabled and point to the branch alias.
3. Submit a clearly labeled test reservation using a test email address.
4. Confirm the row appears in the development Supabase table and the owner inbox receives the alert.
5. Confirm the test guest receives the reservation email.
6. Submit a test catering inquiry and repeat the checks.
7. Delete or mark test rows clearly in the admin dashboard after verification.

Never use real customer data for test submissions. Do not test these notifications against production before explicit owner approval.
