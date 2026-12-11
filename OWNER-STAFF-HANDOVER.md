# Rockland Grub — Owner and Staff Access Handover

This setup is intentionally incomplete until the restaurant owner supplies their own email address. Do not create a default owner or share a service-role key with browser code.

## What is now in the development branch

- The admin dashboard has an owner-only Staff Management tab.
- The owner can invite a staff email address.
- Invited accounts receive the normal Supabase invitation email and set their own password.
- The owner can deactivate or restore staff access.
- The server endpoint verifies the signed-in user and checks the active owner role before every staff-management action.
- The database migration separates owner and staff roles.

## Required one-time handover

### 1. Apply the owner-role migration

In the DEVELOPMENT Supabase project's SQL Editor, run:

`supabase/migrations/20261211000200_owner_staff_management.sql`

This migration depends on the existing initial-schema and security-hardening migrations having already been applied.

### 2. Set Vercel environment variables

In the `rocklandgrub-development` Vercel project, add these variables for Preview:

- `SUPABASE_URL` — development project URL
- `SUPABASE_ANON_KEY` — development publishable/anon key
- `SUPABASE_SERVICE_ROLE_KEY` — development service-role secret; server-side only, never expose in HTML or client JavaScript

Redeploy the preview after adding them. Do not set production values as part of this development handover.

### 3. Provision the owner

When the owner confirms the email address:

1. Create/invite that person in Supabase Authentication → Users.
2. Copy the new Auth user's UUID.
3. Run this in the DEVELOPMENT SQL Editor, replacing the placeholder with that UUID:

```sql
insert into public.restaurant_staff (user_id, role, active)
values ('OWNER-AUTH-USER-UUID', 'owner', true)
on conflict (user_id) do update
set role = 'owner', active = true;
```

4. Have the owner accept the Supabase invitation and sign in at `/admin`.
5. Confirm that the Staff Management tab appears.

### 4. Test the owner workflow

- Invite a test staff email from Staff Management.
- Confirm the invitation arrives and the staff member can set a password.
- Confirm the staff account can view reservations and private event inquiries.
- Confirm staff cannot see Staff Management or call the staff API successfully.
- Deactivate the test staff account and verify that their access to protected records is denied.
- Restore access and verify again.

## Important security notes

- Public signup should remain disabled in Supabase Auth.
- Do not place the service-role key in `admin.html`, `reservations.html`, or any public asset.
- The first owner must be provisioned manually during handover; the application does not guess an owner email.
- Staff invitations and roster changes are not usable until the Preview server environment variables and owner row are configured.
- The security-hardening migration is required for staff-only reservation visibility. Apply and verify it in DEVELOPMENT before testing.
- Keep production database and Vercel environment variables untouched until the client explicitly approves launch.
