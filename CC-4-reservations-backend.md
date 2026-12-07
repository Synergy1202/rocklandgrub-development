# CC-4: Reservations Page + Supabase Backend

## Context
You are working on `C:\Projects\grub`. Building a new reservations page and the Supabase backend for both the reservation system and the catering inquiry form.

**Read `00-DESIGN-SYSTEM.md` first** — it contains the full color palette, typography, shared header/footer, and nav structure.

---

## Page 1: `reservations.html` — Reservation Booking

### Overview
A clean, user-friendly reservation form that shows available time slots and lets guests book a table. The restaurant uses Toast for POS but Toast doesn't embed — so this is a standalone system. Data is stored in Supabase.

### Design
- Cream/gold theme from design system
- Shared header/footer
- Clean, centered form layout — not cluttered
- Mobile-friendly (most bookings will be from phones)

### User Flow
1. User selects a **date** (date picker, min = tomorrow, max = 60 days out)
2. System fetches available slots for that date from Supabase
3. User selects a **time slot** from available options (shown as tappable pills/buttons)
4. User selects **party size** (1–10, or "11+ — call us")
5. User enters: **Name**, **Phone**, **Email**, **Special Requests** (optional textarea)
6. User hits "Reserve My Table"
7. Confirmation screen: "You're booked! We'll send a confirmation to your email."
8. Data is inserted into Supabase `reservations` table

### Time Slot Display
- Show slots as pill buttons in a grid (e.g., `12:00 PM` `12:30 PM` `1:00 PM` ... `8:30 PM`)
- Available slots are gold/clickable, full slots are grayed out
- Slots are every 30 minutes from 12:00 PM to 8:30 PM (last seating)
- Operating days: Tuesday – Saturday only
- Sunday/Monday: show "We're closed on Sundays and Mondays" message

### Capacity Config
- **Total restaurant capacity: 65 seats**
- **Assumed dining duration: 90 minutes** (a reservation occupies seats for 3 consecutive 30-min slots)
- Availability check: for any slot, sum `party_size` from all non-cancelled reservations whose dining window overlaps that slot (i.e., reservations booked at that slot, the slot before, or two slots before)
- Available seats = 65 − overlapping covers
- If a party size would exceed remaining seats, that slot shows as unavailable
- This is configurable via a `restaurant_config` table (total_capacity, dining_duration_minutes)

### Validation
- Required: date, time slot, party size, name, phone
- Phone: basic format validation
- Email: standard email validation
- Don't allow past dates or closed days (Sun/Mon)
- Don't allow slots that are already full

### SEO
- Title: "Reservations – Rockland Grub | Book a Table, West Nyack NY"
- Meta description: "Reserve your table at Rockland Grub in West Nyack. Asian-fusion dining Tuesday through Saturday, 12 PM – 9 PM. Book online or call (845) 535-3580."
- Canonical: `https://rocklandgrubs.com/reservations.html`

---

## Page 2: `admin.html` — Staff Admin Dashboard

### Overview
A simple, protected dashboard for restaurant staff to view and manage reservations and catering inquiries.

### Access
- Accessed via `rocklandgrubs.com/admin.html`
- Protected by a simple login form (Supabase Auth — email/password)
- Only pre-created staff accounts can log in (no public signup)

### Dashboard Sections

**Reservations Tab (default)**
- Date picker to filter by date (defaults to today)
- Table showing: Time Slot, Party Size, Name, Phone, Email, Special Requests, Status
- Status options: Confirmed (default), Seated, Cancelled, No-Show
- Click a row to update status
- Today's summary at top: total reservations, total covers (sum of party sizes)

**Catering Inquiries Tab**
- Table showing: Date Submitted, Name, Email, Phone, Event Date, Guest Count, Package, Message, Status
- Status options: New (default), Contacted, Confirmed, Completed
- Click a row to update status
- Sort by most recent first

### Design
- Use the cream/gold theme but simpler — data-focused, not marketing
- Responsive table (cards on mobile)
- Simple and functional over pretty

---

## Supabase Setup

### Database Tables

```sql
-- Reservations
CREATE TABLE reservations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  time_slot TIME NOT NULL,
  party_size INTEGER NOT NULL CHECK (party_size > 0 AND party_size <= 20),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  special_requests TEXT,
  status TEXT DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'seated', 'cancelled', 'no-show')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Restaurant Config (global settings)
CREATE TABLE restaurant_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

INSERT INTO restaurant_config (key, value) VALUES
  ('total_capacity', '65'),
  ('dining_duration_minutes', '90'),
  ('slot_interval_minutes', '30'),
  ('first_slot', '12:00'),
  ('last_slot', '20:30'),
  ('open_days', '2,3,4,5,6');  -- Tue=2 through Sat=6

-- Catering Inquiries
CREATE TABLE catering_inquiries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  event_date DATE,
  guest_count INTEGER,
  package_tier TEXT CHECK (package_tier IN ('basic', 'mid', 'star', 'not_sure')),
  message TEXT,
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'confirmed', 'completed')),
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### Row Level Security (RLS)

```sql
-- Public can INSERT reservations (booking) and catering inquiries
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can book" ON reservations FOR INSERT WITH CHECK (true);
CREATE POLICY "Public slot check" ON reservations FOR SELECT USING (true);

ALTER TABLE catering_inquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit inquiry" ON catering_inquiries FOR INSERT WITH CHECK (true);

ALTER TABLE restaurant_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read config" ON restaurant_config FOR SELECT USING (true);

-- Authenticated staff can read all + update
CREATE POLICY "Staff can update reservations" ON reservations FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Staff can read inquiries" ON catering_inquiries FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Staff can update inquiries" ON catering_inquiries FOR UPDATE USING (auth.role() = 'authenticated');
```

### API Calls (from frontend JavaScript)

**Check available slots** (reservations.html):
```javascript
const TOTAL_CAPACITY = 65;
const DINING_SLOTS = 3; // 90 min ÷ 30 min = 3 slots

// Generate all slot times for the day (12:00 to 20:30, every 30 min)
const allSlots = [];
for (let h = 12; h <= 20; h++) {
  allSlots.push(`${String(h).padStart(2,'0')}:00`);
  if (h < 20 || (h === 20 && true)) allSlots.push(`${String(h).padStart(2,'0')}:30`);
}
// Filter: last slot is 20:30

// Fetch ALL non-cancelled reservations for the selected date
const { data: booked } = await supabase
  .from('reservations')
  .select('time_slot, party_size')
  .eq('date', selectedDate)
  .neq('status', 'cancelled');

// For each slot, calculate occupied seats.
// A reservation at slot S occupies seats at S, S+30min, and S+60min.
// So for slot T, we count reservations where T is within [their_slot, their_slot + 60min].
function getOccupiedSeats(targetSlot) {
  const target = timeToMinutes(targetSlot);
  let occupied = 0;
  booked.forEach(r => {
    const start = timeToMinutes(r.time_slot);
    // This reservation occupies seats from 'start' to 'start + 60 min'
    if (target >= start && target <= start + 60) {
      occupied += r.party_size;
    }
  });
  return occupied;
}

function timeToMinutes(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

// Build available slots with remaining capacity
const available = allSlots.map(slot => ({
  time: slot,
  remaining: TOTAL_CAPACITY - getOccupiedSeats(slot)
})).filter(s => s.remaining >= partySize); // Only show if party fits
```

**Submit reservation** (reservations.html):
```javascript
const { error } = await supabase.from('reservations').insert({
  date: selectedDate,
  time_slot: selectedSlot,
  party_size: partySize,
  name, phone, email, special_requests
});
```

**Submit catering inquiry** (catering.html — wire this into CC-3's form):
```javascript
const { error } = await supabase.from('catering_inquiries').insert({
  name, email, phone, event_date, guest_count, package_tier, message
});
```

### Supabase Client Setup
Include the Supabase JS client via CDN in each page that needs it:
```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script>
  const SUPABASE_URL = 'https://YOUR_PROJECT.supabase.co';
  const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY';
  const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
</script>
```

**TODO for Jordan:** Create a Supabase project, run the SQL above, and replace the URL + anon key placeholders. The anon key is safe to expose in client-side code — RLS policies protect the data.

### Email Notifications (optional, Phase 2)
- Use Supabase Database Webhooks or Edge Functions to send email on new reservation/inquiry
- Options: Resend, SendGrid, or Supabase's built-in email (via Auth hooks)
- Not required for launch — staff can check the admin dashboard

---

## File Output
- `reservations.html` — public booking page
- `admin.html` — staff dashboard (login-protected)
- `supabase-setup.sql` — SQL file with all table creation, RLS policies, and seed data
- Update `catering.html` (from CC-3) — add Supabase client + wire the inquiry form's submit handler

## Important Notes
- Supabase anon key goes in a clearly marked placeholder — Jordan will fill in after creating the project
- The admin page login uses Supabase Auth (email/password) — no custom auth system
- All frontend is vanilla JS — no React/Vue/frameworks
- Toast integration is deferred — the reservation system is standalone for now