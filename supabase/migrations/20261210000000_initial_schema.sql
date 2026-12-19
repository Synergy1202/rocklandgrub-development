-- ─────────────────────────────────────────────────────────────
-- Rockland Grub — Supabase setup
-- Run this once in the SQL editor of a new Supabase project.
-- After running, copy the project's Project URL + anon key into
-- reservations.html, admin.html, and catering.html (the SUPABASE_*
-- placeholders near the top of each <script>).
-- ─────────────────────────────────────────────────────────────


-- ============================================================
-- 1. TABLES
-- ============================================================

-- 1a. Public restaurant config (capacity, slot grid, open days)
CREATE TABLE IF NOT EXISTS restaurant_config (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- 1b. Reservations
CREATE TABLE IF NOT EXISTS reservations (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date             DATE NOT NULL,
  time_slot        TIME NOT NULL,
  party_size       INTEGER NOT NULL CHECK (party_size BETWEEN 1 AND 10),
  name             TEXT NOT NULL,
  phone            TEXT NOT NULL,
  email            TEXT,
  special_requests TEXT,
  status           TEXT DEFAULT 'pending'
                     CHECK (status IN ('pending', 'confirmed', 'seated', 'cancelled', 'no-show')),
  created_at       TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reservations_date_idx        ON reservations (date);
CREATE INDEX IF NOT EXISTS reservations_date_status_idx ON reservations (date, status);

-- 1c. Catering Inquiries
--     `seats_blocked` is auto-populated to `guest_count` when status moves to
--     'confirmed' (via trigger in section 4). The reservation system subtracts
--     SUM(seats_blocked) from per-date capacity for confirmed events.
CREATE TABLE IF NOT EXISTS catering_inquiries (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL,
  phone         TEXT NOT NULL,
  event_date    DATE,
  guest_count   INTEGER CHECK (guest_count IS NULL OR guest_count BETWEEN 1 AND 200),
  package_tier  TEXT CHECK (package_tier IN ('basic', 'mid', 'star', 'not_sure')),
  message       TEXT,
  summary       TEXT,                   -- pre-built event summary from the catering builder
  seats_blocked INTEGER,                -- defaults to guest_count when status='confirmed'
  status        TEXT DEFAULT 'new'
                  CHECK (status IN ('new', 'contacted', 'confirmed', 'completed')),
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS catering_inquiries_created_idx ON catering_inquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS catering_inquiries_status_idx  ON catering_inquiries (status);


-- ============================================================
-- 2. SEED DATA — restaurant config
-- ============================================================

INSERT INTO restaurant_config (key, value) VALUES
  ('total_capacity',          '35'),    -- seats (owner-confirmed)
  ('dining_duration_minutes', '90'),    -- a reservation occupies 3 × 30-min slots
  ('slot_interval_minutes',   '30'),
  ('first_slot',              '12:00'), -- first seating
  ('last_slot',               '19:30'), -- last seating 7:30 PM (kitchen closes 21:00)
  ('open_days',               '2,3,4,5,6') -- ISO weekday: Tue–Sat (Mon=1, Sun=7)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;


-- ============================================================
-- 3. ROW LEVEL SECURITY
-- ============================================================

-- 3a. restaurant_config — public read only
ALTER TABLE restaurant_config ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read config"        ON restaurant_config;
DROP POLICY IF EXISTS "Staff can update config"       ON restaurant_config;
CREATE POLICY "Public can read config"
  ON restaurant_config FOR SELECT
  USING (true);
CREATE POLICY "Staff can update config"
  ON restaurant_config FOR UPDATE
  USING (auth.role() = 'authenticated');

-- 3b. reservations — public can insert + select (to check availability);
--      only authenticated staff can update / delete
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can book"                ON reservations;
DROP POLICY IF EXISTS "Public slot availability read"  ON reservations;
DROP POLICY IF EXISTS "Staff can update reservations"  ON reservations;
DROP POLICY IF EXISTS "Staff can delete reservations"  ON reservations;
CREATE POLICY "Anyone can book"
  ON reservations FOR INSERT
  WITH CHECK (true);
CREATE POLICY "Public slot availability read"
  ON reservations FOR SELECT
  USING (true);
CREATE POLICY "Staff can update reservations"
  ON reservations FOR UPDATE
  USING (auth.role() = 'authenticated');
CREATE POLICY "Staff can delete reservations"
  ON reservations FOR DELETE
  USING (auth.role() = 'authenticated');

-- 3c. catering_inquiries — public can insert; only staff can read/update/delete
ALTER TABLE catering_inquiries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can submit inquiry"        ON catering_inquiries;
DROP POLICY IF EXISTS "Staff can read inquiries"         ON catering_inquiries;
DROP POLICY IF EXISTS "Staff can update inquiries"       ON catering_inquiries;
DROP POLICY IF EXISTS "Staff can delete inquiries"       ON catering_inquiries;
CREATE POLICY "Anyone can submit inquiry"
  ON catering_inquiries FOR INSERT
  WITH CHECK (true);
CREATE POLICY "Staff can read inquiries"
  ON catering_inquiries FOR SELECT
  USING (auth.role() = 'authenticated');
CREATE POLICY "Staff can update inquiries"
  ON catering_inquiries FOR UPDATE
  USING (auth.role() = 'authenticated');
CREATE POLICY "Staff can delete inquiries"
  ON catering_inquiries FOR DELETE
  USING (auth.role() = 'authenticated');


-- ============================================================
-- 4. VALIDATION CONSTRAINTS + TRIGGERS
-- ============================================================
-- These are no-ops on a fresh install (the CREATE TABLE statements
-- above already embed the right checks). They exist so that re-runs
-- against an older schema bring the table up to date.

DO $$
BEGIN
  ---------------------------------------------------------------
  -- reservations.party_size : tighten the legacy 1..20 to 1..10.
  -- Drop the old auto-named CHECK if it survives, then add a
  -- named one. NOT VALID skips validation on legacy rows.
  ---------------------------------------------------------------
  PERFORM 1
  FROM pg_constraint c
  JOIN pg_class t ON c.conrelid = t.oid
  WHERE t.relname = 'reservations'
    AND c.contype = 'c'
    AND pg_get_constraintdef(c.oid) ILIKE '%party_size%>%0%';
  IF FOUND THEN
    EXECUTE (
      SELECT 'ALTER TABLE reservations DROP CONSTRAINT ' || quote_ident(c.conname)
      FROM pg_constraint c
      JOIN pg_class t ON c.conrelid = t.oid
      WHERE t.relname = 'reservations'
        AND c.contype = 'c'
        AND pg_get_constraintdef(c.oid) ILIKE '%party_size%>%0%'
      LIMIT 1
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'reservations_party_size_range'
  ) THEN
    ALTER TABLE reservations
      ADD CONSTRAINT reservations_party_size_range
      CHECK (party_size BETWEEN 1 AND 10) NOT VALID;
  END IF;

  ---------------------------------------------------------------
  -- catering_inquiries.guest_count BETWEEN 1 AND 200 (nullable
  -- inquiries are still allowed — staff fills it in later).
  ---------------------------------------------------------------
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'catering_guest_count_range'
  ) THEN
    ALTER TABLE catering_inquiries
      ADD CONSTRAINT catering_guest_count_range
      CHECK (guest_count IS NULL OR guest_count BETWEEN 1 AND 200) NOT VALID;
  END IF;

  ---------------------------------------------------------------
  -- catering_inquiries.seats_blocked column (idempotent).
  ---------------------------------------------------------------
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'catering_inquiries' AND column_name = 'seats_blocked'
  ) THEN
    ALTER TABLE catering_inquiries ADD COLUMN seats_blocked INTEGER;
  END IF;
END $$;

-- reservations.date must not be a past date AT INSERT TIME.
-- A plain CHECK with CURRENT_DATE would re-fail every UPDATE the day
-- after a row was inserted (e.g., updating status from 'confirmed' to
-- 'seated' the day-of would pass, but the day-after would not). Use a
-- trigger that only validates on INSERT, leaving status updates free.
CREATE OR REPLACE FUNCTION reservations_no_past_dates()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.date < CURRENT_DATE THEN
    RAISE EXCEPTION 'Reservation date must be today or later (got %)', NEW.date;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS reservations_no_past_dates_trg ON reservations;
CREATE TRIGGER reservations_no_past_dates_trg
  BEFORE INSERT ON reservations
  FOR EACH ROW EXECUTE FUNCTION reservations_no_past_dates();

-- catering_inquiries: auto-set seats_blocked = guest_count when status
-- becomes 'confirmed' and the staff member hasn't overridden it manually.
-- Fires on both INSERT and UPDATE so admin can confirm an existing inquiry.
CREATE OR REPLACE FUNCTION catering_set_seats_blocked()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'confirmed' AND NEW.seats_blocked IS NULL AND NEW.guest_count IS NOT NULL THEN
    NEW.seats_blocked := NEW.guest_count;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS catering_set_seats_blocked_trg ON catering_inquiries;
CREATE TRIGGER catering_set_seats_blocked_trg
  BEFORE INSERT OR UPDATE ON catering_inquiries
  FOR EACH ROW EXECUTE FUNCTION catering_set_seats_blocked();

-- ─────────────────────────────────────────────────────────────
-- public_catering_blocks
--   The anonymous reservations.html page needs to know which
--   *dates* are blocked by a confirmed private event so it can
--   gray them out on the booking calendar. catering_inquiries
--   itself is staff-only (PII: names, emails, phones, messages),
--   so we publish a strictly two-column view that exposes ONLY
--   `event_date` + `seats_blocked` and only rows with
--   status = 'confirmed'.
--
--   `WITH (security_invoker = false)` makes the view run as its
--   owner (the SQL editor's role, normally `postgres`), bypassing
--   the underlying RLS on catering_inquiries. We then grant
--   anon + authenticated SELECT on the view itself. No PII leaks.
-- ─────────────────────────────────────────────────────────────
CREATE OR REPLACE VIEW public_catering_blocks
WITH (security_invoker = false) AS
SELECT
  event_date,
  COALESCE(seats_blocked, guest_count, 0) AS seats_blocked
FROM catering_inquiries
WHERE status = 'confirmed'
  AND event_date IS NOT NULL;

GRANT SELECT ON public_catering_blocks TO anon, authenticated;


-- ============================================================
-- 5. REALTIME (live updates for admin.html)
-- ============================================================
-- Adds the two write-target tables to Supabase's Realtime
-- publication so the admin dashboard can subscribe to INSERTs
-- via supabase.channel().on('postgres_changes', ...).
-- Wrapped in a DO block so re-running the file is safe.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'reservations'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE reservations;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'catering_inquiries'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE catering_inquiries;
  END IF;
END $$;


-- ============================================================
-- 6. STAFF ACCOUNTS
-- ============================================================
-- Create staff users via the Supabase Auth dashboard:
--   Authentication → Users → Add user → "Send invite" or "Create user"
-- Disable "Enable signups" so the public cannot create accounts:
--   Authentication → Providers → Email → toggle off "Enable signups"
--
-- Any user that authenticates via Supabase Auth will be treated as staff
-- by the RLS policies above (auth.role() = 'authenticated').
