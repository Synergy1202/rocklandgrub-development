# CLAUDE.md — Rockland Grub Site Rebuild

## Project
Rockland Grub (rocklandgrubs.com) — Chef Waree's Asian-fusion restaurant, West Nyack, NY.
Static HTML site. No build tools. Each page is self-contained (inline CSS/JS).

## Design System
**READ `00-DESIGN-SYSTEM.md` before ANY work.** It has the full color palette, shared header/footer HTML, nav structure, WCAG contrast rules, review data, and press links.

## Quality Gate
After editing ANY HTML file, run: `npx impeccable detect <filename>`
Fix all issues before considering the file done. Zero anti-patterns is the target.

## Auto-Update
After completing work on any file, update the File Status Tracker in this CLAUDE.md — 
change [ ] to [x] and add a brief note of what was done. This keeps state across sessions.

Key rules enforced by the detector:
- Gold text on light backgrounds: use `#8B6914` (NOT `#c39b6a` or `#e4be8a`)
- Footer bg is ALWAYS `#2C2C2C` with cream text `#F5EDE0`
- Never skip heading levels (h1→h3 without h2)
- Never animate width/height/padding/margin — use transform and opacity
- Keep Lato font despite "overused" warnings — it matches the print menus

## Skills Installed
- `.agents/skills/high-end-visual-design` (Taste Skill)
- `.agents/skills/minimalist-ui` (Taste Skill)

## File Status Tracker

### CC-29: Thank You page redesign
- [x] **thank-you.html** — replaced the generic success banner/card with a dark editorial Chef Waree hero, clear temporary inquiry-pause guidance, and three useful next-step cards for menu, phone and Toast ordering.
- [x] **Messaging accuracy** — removed the claim that an online form submission was received or that the team would respond; page now reflects the current pause on online contact, reservation and private-event inquiries.
- [x] **Navigation and brand** — retained shared header/footer, mobile call bar, Restaurant JSON-LD and noindex directive; updated title and social descriptions. Uses existing Chef Waree photo.
- [ ] **Quality gate / browser smoke test** — check desktop/mobile, image loading, menu/phone/Toast/directions links, nav dropdown, and no false submission confirmation. Do not merge or deploy to production before review.


### CC-28: Contact page + inquiry pause state
- [x] **contact.html** — redesigned the page with an editorial cream/gold hero, restaurant photo, clear inquiry-pause notice, phone and directions actions, opening hours, and social links.
- [x] **Pause messaging** — removed active links to online reservation and catering inquiry forms from this page. Clearly marks online reservation tools and catering/event requests as temporarily unavailable; directs time-sensitive questions to the restaurant phone.
- [x] **Preserved essentials** — shared header/footer, business address, phone, hours, social profiles, mobile call bar, and Restaurant JSON-LD retained.
- [ ] **Quality gate / browser smoke test** — check desktop/mobile rendering, image loading, phone/directions/social links, nav dropdown, and confirm no online inquiry form is presented as active. Do not merge or deploy to production before review.


### CC-27: Location page editorial refresh
- [x] **location.html** — replaced the generic location hero and repeated photo-card layout with a bold editorial visit hero, quick-reference address/hours/parking strip, asymmetric dining-room photo composition, dark private-event showcase, and a directions/map finish.
- [x] **Content and navigation** — retained the existing business address, phone, opening hours, map asset, event-space photos, private-events route, shared navigation/footer, mobile call bar, and structured Restaurant data. Updated page title and social descriptions for visit intent.
- [x] **Responsive styling** — added dedicated tablet/mobile layouts; preserved the cream/gold palette, Playfair/Lato typography, dark section contrast, and reduced-motion support.
- [ ] **Quality gate / browser smoke test** — run `npx impeccable detect location.html` and check desktop/mobile rendering, image loading, map directions, call links, and navigation in the preview. Do not merge or deploy to production before review.


### CC-26: "Catering" → "Private Events" display-text rename (site-wide)
Brand rename of the customer-facing label only. **The `/catering` route, the `catering_inquiries` table, the `cateringForm` id, `form_source=catering`, all JS identifiers, storage keys, console prefixes, and asset filenames are byte-identical** — verified by KEEP-count baseline match + per-file backup diff (every changed line is display text only; zero identifier renames).
- [x] **Backups** — `*.html.bak-rename` for all 12 edited files (not a git repo). **Do NOT upload `.bak-rename` to production** — local rollback only.
- [x] **Discovery + manifest** — 256 raw matches across 21 files; categorized CHANGE / KEEP-path / KEEP-identifier / AMBIGUOUS and reviewed with Jordan before editing. No verb forms (`cater/catered/caters`) exist anywhere, so all changes are clean noun/heading swaps.
- [x] **Jordan's AMBIGUOUS decisions** — (1) venue "Catering Hall" → **"Event Space / Event Hall"** (matches catering.html's existing "Our Event Space"); (2) index.html "catering trays" → **"party trays"** (kept on the take-home side — take-home trays is a *separate* offering from Private Events, must not be conflated); (3) admin.html → **rebrand staff-visible UI text only**, leave internal meta/JSON-LD + all code identifiers.
- [x] **Nav + footer link** `Catering &amp; Events` → `Private Events` on all 12 pages (href `/catering` preserved). Standalone "Catering" link/CTA text fixed on 404.html and the menu.html hero outline button.
- [x] **Meta/title/OG copy** — index, contact (title + desc + og:desc), 404, location (og:desc "catering hall"→"event hall"), catering (title + og:title drop "& Catering", desc "catering packages"→"private event packages").
- [x] **catering.html** — hero `aria-label`s, noscript copy, venue image alts (→ event hall/space), form `<h2>` "Catering Inquiry"→"Private Event Inquiry", nav active link. KEEP: canonical, og:url, og:image, bg/poster/video/PDF paths, `id="cateringForm"`, `name=form_source value=catering`, `[catering]` logs, `rg_last_catering_submit`, `catering_inquiries`.
- [x] **gallery.html** — 4 image alts + captions (→ "Private event spread", "Event hall", "Outdoor event space"); image `src` paths kept.
- [x] **location.html** — `<h2>Our Catering Hall`→`Our Event Space`, venue image alts, body "explore catering packages"→"explore private event packages". CSS/HTML code comments ("CATERING HALL …") left as-is (internal).
- [x] **reservations.html** — nav/footer links + body "explore catering"→"explore private events". **All availability JS untouched** (`cateringBlocked`, `public_catering_blocks`, `availabilityMap.catering`, `FULL_DATE_THRESHOLD`).
- [x] **admin.html (staff UI)** — tab label "Catering Inquiries"→"Private Event Inquiries", seats breakdown "· N catering"→"· N private events" (static + template literal — `${catering}` var kept), delete-confirm dialog, new-inquiry push notification, sign-in subcopy. KEEP: `data-tab="catering"`, `id="tab-catering"`/`id="catering*"`, `loadCatering`/`renderCatering`/`loadCateringBlockedFor`, `catering_inquiries`, `sb.channel('admin-catering')`, meta desc + JSON-LD.
- [x] **Untouched by design** — `menu_updatedpool.html` (do-not-touch list), `sitemap.xml`/`robots.txt`/canonical `/catering` URLs, `manifest.json` admin description, `supabase-setup.sql`, internal `.md` docs.
- [x] **Verification** — KEEP greps all match pre-edit baseline (href=/catering 28, form_source 1, id=catering* 9, JS fns 21, db table 8, data-tab 1, storage key 1, sitemap 1). Zero visible-text "Catering" between tags on live pages; remaining attribute matches are asset/URL paths + admin internal meta only. 32 "Private Event" strings now present. Inline JS: all edited files parse clean (0 errors). Per-file backup diff audited — display text only.
- Needs Jordan in a browser: §6 functional smoke test — submit the inquiry form (confirm `catering_inquiries` insert still works under the RLS policy), confirm gratuity calc + confirmation/emails carry the new wording, and re-scrape OG via the FB/LinkedIn debuggers so the "Private Events" title/desc replace the cached "Catering" preview.

### CC-25: menu.html order panel — estimated tax line
- [x] **Backup** — `menu.html.bak-tax` created before edits.
- [x] **HTML** — the single "Estimated Total" row in `.order-panel-foot` replaced with three stacked rows (`.order-subtotal-row` #orderSubtotal, `.order-tax-row` #orderTax, `.order-final-row` #orderTotal) + a `.order-disclaimer` line. `id="orderTotal"` kept on the final row so existing JS refs keep working. Call/Copy/Clear buttons untouched.
- [x] **CSS** — replaced the two `.order-total-row` rules with a scoped block: base row tightened (`margin-bottom:.35rem`, `.88rem`), subtotal/tax rows lighter (Lato `.9rem` `--text` weight 600), final row gets the Playfair `--accent-deep` bold treatment + top border, and `.order-disclaimer` small-print styling. **Deviation from prompt (quality-gate driven):** prompt specified `.order-disclaimer{font-size:.7rem;color:var(--text-light)}` but that tripped impeccable twice — `tiny-text` (11.2px < 12px) and `low-contrast` (3.2:1, #8A8A8A on the #FAF6EE panel). Bumped to `font-size:.78rem` (12.48px) and `color:var(--text-secondary)` (#5A5A5A, ~6:1) — the exact `--text-light`→`--text-secondary` fix CC-22 used for the same finding on the 404 page. Disclaimer still wraps to ~2 lines in the 320px panel.
- [x] **JS** — `const TAX_RATE = 0.0888;` added with the cart element refs (rate lives only in this constant; never rendered in the UI). Added `orderSubtotal`/`orderTax` refs. `renderCart()` now computes `subtotal = Σ price×qty`, `tax = subtotal*TAX_RATE`, `total = subtotal+tax` and writes all three (null-guarded). `orderCount` unchanged (still `Σ qty`). Copy List string now emits Subtotal / Estimated tax / Estimated total + a one-line "(Tax is estimated; some items may be exempt. Excludes tip.)" disclaimer above the call-to-order line. Adapted to the real code (qty-aware reduce + `$${x.toFixed(2)}` formatting, not the prompt's assumed `fmt()`/`cart.length`).
- [x] **Verification** — all 9 §5 greps pass exactly (orderSubtotal/orderTax/orderTotal=1, order-disclaimer=2, TAX_RATE=1, `8.88%`=0, `8.88`=0, final-row CSS=1, disclaimer copy=2). Inline JS: 2 blocks, 0 parse errors. Tax math confirmed: $20→tax $1.78→total $21.78; $30→tax $2.66→total $32.66; $0→all $0.00. `npx impeccable detect` (equal-extension copy): 15 findings, identical categories to the pre-edit backup — **0 net new anti-patterns** after the disclaimer contrast/size fix.
- Needs Jordan in a browser: the §6 smoke test (add items, confirm row math live, Copy List paste, Clear resets to $0.00, mobile ≤768px layout). Math + markup verified from CLI; live rendering is the remaining gap.

### CC-24: menu.html PDF-source corrections (prices, badges, new section, finder sync)
- [x] **Backup** — `menu.html.bak` created before any edits.
- [x] **Entree builder `data-eprices` (8 cards)** — Red/Green/Jungle Curry `beef` 20→21; Panang `beef` 21→23; Mixed Veg `ssc` 23→24 + `duck` null→24; Baby Bok Choy `duck` null→24 (ssc stays 23); Cashew `beef` 22→23 + `duck` null→24; Ginger Sauce `ahi` 25→24. Drunken/Pad Thai/Garlic Ramen/Nasi/Tom Yum FR/Coconut-Garlic/Pad Grapow untouched (already matched PDF). Mixed Veg & Baby Bok Choy had identical source strings — disambiguated by trailing `<h3>` so the ssc divergence (24 vs 23) landed correctly.
- [x] **Tofu/Veg prices (9 cards)** — Pad Thai $20→19, Garlic Ramen Veg $20→19, Nasi $19→18, Tom Yum FR $20→18, Pad Graprow $20→18, Red/Green Curry $20→19, Panang $21→19, Jungle Veg $20→19, Coconut Garlic Rice (TB/Red/Green) $20→19. Both visible `<span class="price">` and `data-price` updated in lockstep.
- [x] **Standalone prices** — Korean Beef BBQ Plate $20→21 (card span + data-price); Whole Crispy Sea Bass $35→38 (card span + data-price + the `sub-header` "— $38" text).
- [x] **Salad add-ons** — each $1 lower: chicken +$4, shrimp +$5, salmon +$8, soft-shell crab +$12.
- [x] **Cheese Quesadilla $10 (V)** added as final `#quesadillas` card (`data-name="Quesadilla – Cheese"`).
- [x] **Wings split** — single "BBQ / Buffalo" card replaced by two cards: Buffalo ($12) + Chipotle BBQ ($12), both "Served with bleu cheese".
- [x] **Jungle Curry prep note** — appended bold "Salmon &amp; half seabass served non-fried." to the entree description.
- [x] **Share Plate banner** — reworded to PDF semantics: "A $5.95 charge applies if the kitchen splits or plates an entrée for sharing."
- [x] **Tag/badge fixes** — Arugula salad → `V Nuts` + both badges; Pretzel Sticks → `V` + badge; Golden Mountain Tofu (Thai) → `V Spicy` + added Spicy badge.
- [x] **12 Egg badges** — Tom Yum (Veg/Chx/Shrimp), Tom Kha (Veg/Chx/Shrimp), Laksa (all 6) each gained `Egg` in `data-tags` + an `<span class="badge">Egg</span>`. Soup-cup versions intentionally left alone (no egg in their short descriptions).
- [x] **Add-Ons section** — new `<section id="addons">` inserted before `#desserts`, plus a quick-nav chip between Sides and Desserts. 10 informational protein-upcharge cards, no `add-btn` (reference cards, like "2 Scoops of Ice Cream") so no standalone upcharge line-items hit the cart.
- [x] **`finderData` JS (5 edits, logic untouched)** — Panang Beef `price:21→23` (both `curries` + `any`), Korean BBQ Plate `20→21` (both arrays), Whole Crispy Sea Bass `35→38` (`any`), Arugula `tags:[]→['V','Nuts']` (`light`).
- [x] **Removed 2 non-PDF tofu cards** — Coconut Garlic Rice w/ Tofu "Dried Red/Green" ($21) and Korean Beef BBQ – Portobello ($18). The legitimate TB/Red/Green Coconut Garlic Rice tofu card ($19) preserved.
- [x] **Verification** — all 21 Section-13 greps returned expected counts (section count 16→17, Wings split, addons present, Egg bowls=12, finder fixes=2/1, removals=0, etc.). Inline JS: 2 blocks, 0 parse errors via `new Function()`. `npx impeccable detect`: identical findings to the pre-edit backup (15 vs 15, same categories) when run on equal-extension copies — **0 new anti-patterns introduced**; all remaining are pre-existing design-system items (gold-button contrast, cream palette, hero overflow/padding, Lato exception, $-prices misread as section markers).

### CC-23: Clean URLs via .htaccess rewrite + sitewide href rewrite
Goal: one canonical extensionless URL per page (`/menu`, not `/menu.html`), with the `.html` form 301-redirecting to consolidate SEO. Friendly aliases (`/dinein`, `/reserve`, `/events`) invisibly map to the real page. Static assets untouched.

#### `.htaccess` rewrite chain (order matters)
1. **Trailing-slash strip** — `/menu/ → /menu` via 301. `RewriteCond %{REQUEST_FILENAME} !-d` keeps existing directories alone, and the rule's regex `^(.+)/$` requires at least one char before the slash so the root `/` is never matched.
2. **`.html` strip (301)** — Uses `%{THE_REQUEST}` (not `%{REQUEST_URI}`) so it ONLY fires on real browser requests, not on internal rewrites from rule 5. Pattern: `\s/+([^?\s]+)\.html(\?[^\s]*)?\s` — captures the page name AND preserves any query string. `/menu.html?utm=foo` → `/menu?utm=foo`.
3. **Friendly aliases (invisible internal rewrites)** — only the patterns that DON'T already match a real `.html` filename:
   - `dinein`, `dine-in` → menu.html
   - `take-home`, `trays` → takehome.html
   - `events` → catering.html
   - `reserve`, `book` → reservations.html
   - `photos` → gallery.html
   - `/takehome`, `/catering`, `/reservations`, `/about`, `/contact`, `/location`, `/gallery`, `/admin`, `/photos`/`/menu` etc. that match their real filenames are handled by rule 5.
4. **Comment-only "rule 4"** — placeholder note that no asset-blocking rule is needed (assets live under `public/`, never have `.html` appended).
5. **Catch-all clean URL → .html** — `RewriteCond %{REQUEST_FILENAME} !-f / !-d / \.html -f` so the rewrite ONLY happens when the URL isn't already a real file/dir AND the `.html` version exists. This is what protects all `public/images/*.jpg`, `public/files/*.pdf`, etc.
6. **ErrorDocument 404 /404.html** — unchanged.

#### Internal href rewrite (177 hrefs across 12 files)
Ran a transparent, auditable Node migration script (`_migrate-hrefs.js`, deleted after run) that replaced every `href="page.html"` and `href="page.html#fragment"` with `href="/page"` and `href="/page#fragment"`. Per-file counts:
- index.html: 22 · about.html: 15 · menu.html: 15 · catering.html: 14 · reservations.html: 16 · location.html: 16 · contact.html: 16 · gallery.html: 14 · takehome.html: 14 · thank-you.html: 15 · admin.html: 1 · 404.html: 19
- Special case: `href="index.html"` → `href="/"` (the homepage root), not `/index`. Fragments preserved.
- `menu_updatedpool.html` intentionally untouched (do-not-touch list).
- External URLs (TripAdvisor `.html`, Toast Tab, social media), asset paths (`public/images/...`, `public/files/...`), and `tel:` / `mailto:` links were not matched by the regex and remained unchanged.

#### Canonical, og:url, and JSON-LD self-references (29 cleaned)
A second auditable script (`_migrate-canon.js`, deleted after run) stripped `.html` from `https://rocklandgrubs.com/page.html` patterns in:
- Every `<link rel="canonical">` and `<meta property="og:url">` across the 12 live files.
- Every JSON-LD `"url"` and `"menu"` field that referenced an internal page (e.g., the about.html Person `"url"`, and index/menu/location/gallery's `"menu":"https://rocklandgrubs.com/menu"`).
- index.html canonical correctly stays at `https://rocklandgrubs.com/` (no `/index` suffix); the script special-cases `index` to preserve the root.

#### sitemap.xml
Simple find-replace: `.html` stripped from all 9 URLs (homepage was already root-only). Final state lists `/about, /menu, /takehome, /catering, /reservations, /location, /gallery, /contact` as clean URLs.

#### Verification
- `Grep href="*.html"` across all 12 live files → 0 matches. (`menu_updatedpool.html` excluded.)
- `Grep https://rocklandgrubs.com/*.html` across all 12 live files → 0 matches.
- `Grep rel="canonical"|og:url` → every entry uses clean form; index.html canonical = `/`.
- JS parse check via `new Function()` on every inline script across all 12 files → 0 parse errors.
- `npx impeccable detect` on all 12 → 1 finding each, the documented Lato exception only.

#### What this means for ops
- Old backlinks to `rocklandgrubs.com/menu.html` will 301 to `/menu` automatically. Google will consolidate ranking signals over time.
- The `/dinein`, `/reserve`, `/events` aliases are marketing-shortcut URLs — staff can hand these out (e.g., "rocklandgrubs.com/reserve") and they'll resolve invisibly.
- Mobile QR codes, print menu URLs, business cards can use the cleaner forms — no extension to worry about.
- Hostinger uses Apache shared hosting, so the `.htaccess` will work as-is the moment the files are uploaded.
- TODO for Jordan: upload `.htaccess` to the public root alongside the HTML files. Verify a test URL: `/menu.html` should 301 to `/menu`, `/menu/` should 301 to `/menu`, `/menu` should serve the menu page, `/dinein` should invisibly serve the menu page, `/dineanything-wrong` should hit the on-brand 404.

### CC-22: 404 page + Apache ErrorDocument
- [x] **`404.html` created** in the project root. Reuses the cream/gold design tokens (`--bg #FDF8F0`, `--accent #c39b6a`, `--accent-deep #8B6914`, `--footer-bg #2C2C2C`) and the full shared header (Menus dropdown wired, desktop header phone, mobile hamburger) and footer (4 cols, TripAdvisor `fab fa-tripadvisor`, AliNQuality credit with the static hot-pink dual-stop glow).
- [x] **Layout** — `<body>` is `flex-direction:column` with `min-height:100vh`; `<main class="notfound">` has `flex:1` so the footer always sticks to the viewport bottom regardless of content height. The centered card lives in `<main>` with the watermark layered behind via z-index (1 = watermark, 2 = content).
- [x] **404 typography** — Playfair Display 900-weight, color `--accent-deep` (`#8B6914`, the WCAG-safe gold-on-light per the design system), `clamp(6rem, 18vw, 12rem)`, `letter-spacing:-.04em`, subtle gold glow via `text-shadow:0 4px 24px rgba(195,155,106,.18)`. Scales gracefully from 6rem on phones to 12rem on wide screens.
- [x] **Watermark** — `<img class="notfound-watermark">` of `GrubLogo_nobg.png` absolutely positioned in `<main>`, centered, `opacity:.07`, `filter:grayscale(1) contrast(.8)`, `width:min(420px,70vw)`, `pointer-events:none`, `aria-hidden="true"`. Lazy-loaded. No extra HTTP request beyond the already-cached logo.
- [x] **Copy** — Headline "This page wandered off the menu" (on-brand, friendly, not generic). Body: "The page you're looking for doesn't exist or has been moved. Let's get you back to something delicious."
- [x] **CTAs** — `Back to Home` (`.btn-gold` solid accent) + `View Our Menu` (`.btn-outline-gold` transparent w/ gold border; hover fills `--accent-bg`). Both use the existing `.btn` base with 1.5px border, 8px radius, hover lift, matching the rest of the site.
- [x] **"Or try:" tertiary links** — Reservations · Catering · Contact, separated by middle-dot `<span class="sep">·</span>`, in Playfair gold with a hover underline. Visually deemphasized but discoverable. The italic "Or try:" label uses `--text-secondary` (#5A5A5A) — initially used `--text-light` (#8A8A8A) but that failed 4.5:1 WCAG contrast on the cream `--bg`; bumped per impeccable's low-contrast finding.
- [x] **Heading hierarchy fix** — page has `<h1>` (the headline) and footer has `<h3>`s for the column labels. To avoid the h1→h3 skip impeccable flagged, added `<h2 class="sr-only">Other pages to explore</h2>` before the tertiary-link group. Screen readers get a clean outline; visual layout unchanged.
- [x] **Meta tags** — `<title>Page Not Found – Rockland Grub</title>`, `<meta name="robots" content="noindex,follow">` (don't index the soft-404, but follow the outbound links to give the site juice back), canonical to `/404.html`, description for any SERPs that do index it. No OG image — search/social shouldn't be sharing 404s.
- [x] **Lightweight** — no hero image, no video, no Supabase client, no IntersectionObserver, no realtime listeners. Just the shared chrome + the centered card + the mobile-call-bar smart-sticky IIFE. Same load weight as `thank-you.html`.
- [x] **Mobile call bar** wired identically to the other 10 public pages.
- [x] **`.htaccess` created** in the project root. Single directive: `ErrorDocument 404 /404.html`. Hostinger uses Apache shared hosting, so this is the canonical way to map 404s. A short comment header explains intent for future maintainers.
- [x] **Quality gate** — `npx impeccable detect 404.html`: 3 anti-patterns → 1 (only the documented Lato exception remains). Fixed the contrast issue + the heading skip in a single round of edits.
- TODO for Jordan: nothing required — `.htaccess` only kicks in once the files are on the Hostinger filesystem. Local file:// preview will skip the directive and just show the 404.html when you visit it directly.

### CC-21: PDF link normalisation — every PDF opens in a new tab, none trigger a download
- [x] **catering.html — new "View Menu PDF" hero CTA**. Added between "Send Inquiry" and "Call" buttons in `.hero-ctas`: `<a href="public/files/Rockland_Catering_Menu.pdf" class="btn btn-outline" target="_blank" rel="noopener"><i class="fas fa-file-pdf"></i> View Menu PDF</a>`. Styled to match the existing white-outline-on-dark-hero treatment (`.btn-outline` inherits the same border/hover behaviour as the phone button next to it).
- [x] **catering.html — new noscript banner**. None existed before. Added between `</header>` and `<section class="hero">` using inline styles (catering doesn't have the `.noscript-banner` class that menu/takehome have, so kept it self-contained): "the inquiry builder and form need JavaScript. To view our catering options, view the PDF menu or call (845) 535-3580." Both fallback links inside the banner use `target="_blank" rel="noopener"`.
- [x] **takehome.html — "Download PDF" → "View PDF"**. Button label changed; the existing `target="_blank"` and PDF path stay. `rel` simplified from `"noopener noreferrer"` → `"noopener"` to match the rest of the site (the no-referrer attribute is not needed for our own PDFs and was inconsistent with sibling links). No `download=` attribute existed; nothing to strip.
- [x] **takehome.html noscript** — "download the PDF menu" → "view the PDF menu", plus `target="_blank" rel="noopener"` added (the noscript link previously opened in the current tab).
- [x] **menu.html — verified hero button**. Already correct from CC-19: `href="public/files/Rockland_Dine_In_Menu.pdf"` with `target="_blank" rel="noopener"`. No change needed.
- [x] **menu.html noscript** — same treatment as takehome: "download" → "view" + added `target="_blank" rel="noopener"` so the noscript fallback is consistent with the rest of the site.
- [x] **`menu_updatedpool.html`** — intentionally untouched (do-not-touch list). Still references the old `Rockland_Grub_Menu.pdf` filename; not a live page, no SEO weight, doesn't matter.
- [x] **No `download=` attributes anywhere** in the codebase; verified via grep.
- [x] **Final state across the 3 live pages**: 6 PDF anchors total (3 noscript fallbacks + 3 hero buttons), all with `target="_blank"`, all with `rel="noopener"`, none with `download=`. Every PDF opens in a new tab; none triggers a forced download.
- [x] **Quality gate** — `npx impeccable detect catering.html / takehome.html / menu.html`: only the documented Lato exception on each.

### CC-20: Production prep checklist
- [x] **TIMEGATE @ 3000ms verified** — `reservations.html:MIN_FILL_MS = 3000` and `catering.html:CF_MIN_FILL_MS = 3000` both at production value. No "restore to 3000" TODOs anywhere; nothing was lowered for testing.
- [x] **Debug console statements stripped** from `reservations.html`, `catering.html`, `admin.html`. Removed: boot-time `[…] Supabase URL:` logs, `Copy Summary clicked`, `Copy to Inquiry Form clicked`, `form submit handler fired`, `HONEYPOT triggered`, `TIMEGATE triggered`, `inserting payload`, `insert OK — row:`, `reservation deleted: id`, `catering inquiry deleted: id`. `data` destructure no longer captured where the only consumer was the removed log (reservations insert switched from `.insert(payload).select()` → `.insert(payload)`).
- [x] **Operational `console.warn` upgraded to `console.error`** in 4 try/catch fallback paths so genuine network/permission failures still surface in DevTools without spamming the console on the happy path:
  - `reservations.html`: `loadAvailabilityMap` catch, `loadBookedForDate` catch
  - `catering.html`: `navigator.clipboard.writeText` catch (clipboard fallback path)
  - `admin.html`: `loadCateringBlockedFor` catch, Test-Notification button catch
- [x] **Final console state across 3 pages**: 0 `console.log`, 0 `console.warn`, 12 `console.error` (all in genuine error paths — Supabase select errors, insert failures, delete failures, network catches, clipboard failures).
- [x] **Inline JS still parses** — `new Function()` round-trip on all 5 affected scripts (2 in reservations, 2 in catering, 1 in admin) → 0 parse errors.
- [x] **Image-path audit** — Scanned all 11 HTML pages for `src=` and CSS `url(...)` referencing `https://rocklandgrubs.com/public/` or `/images/` absolutely. **0 absolute local-image references found.** Every image and background URL is relative (`public/images/...`). The `og:image` meta tags correctly use absolute URLs per the OG protocol — those are by spec, not a bug.
- [x] **`.mov` source removal** — already done in CC-17-1 follow-up; re-verified zero `.mov` references anywhere in the codebase.
- [x] **`sitemap.xml`** (project root) — Rewritten to list the 9 indexable URLs (homepage `/` plus about, menu, takehome, catering, reservations, location, gallery, contact). Excluded: `admin.html` (staff-only, robots-disallowed) and `thank-you.html` (post-submission landing, no SEO value). Old sitemap had the homepage twice (`/` and `/index.html`) and indexed a stale PDF URL; cleaned that up. Each entry has `lastmod=2026-05-17`, sensible `changefreq` (weekly for menu + homepage, monthly otherwise), and tiered `priority` (1.0 home, 0.9 menu/reservations, 0.8 takehome/catering, 0.7 about/location/contact, 0.6 gallery).
- [x] **`robots.txt`** (project root) — `User-agent: *` / `Allow: /` / `Disallow: /admin.html` / `Sitemap: https://rocklandgrubs.com/sitemap.xml`. Single-stanza, no UA-specific carve-outs needed.
- [x] **Quality gate** — `npx impeccable detect` on the 3 modified HTML files; each returns only the documented Lato exception. Zero new anti-patterns from the cleanup.

### CC-19: PDF download links — point each page at its dedicated PDF
Audit found 5 `.pdf` links across all HTML files. Updated the 4 that needed it; left `menu_updatedpool.html` alone (do-not-touch list).
- **menu.html** — 2 references swapped: noscript fallback (line 334) and hero "PDF Menu" CTA button (line 371). Both `public/files/Rockland_Grub_Menu.pdf` → `public/files/Rockland_Dine_In_Menu.pdf`.
- **takehome.html** — 2 references swapped: noscript fallback (line 264) and "Download PDF" hero button (line 300). Both `public/files/Rockland_Grub_Menu.pdf` → `public/files/Rockland_Take_Home_Menu.pdf`.
- **catering.html** — no existing PDF link to update; the page is fully interactive (tier tabs + live builder + inquiry form), no "Download PDF" CTA exists. Not adding one without explicit ask. If Jordan wants one, the file at `public/files/Rockland_Catering_Menu.pdf` is ready and a one-line `<a href>` insertion next to "Call (845) 535-3580" in the hero would do it.
- **All other public pages** — scanned for `.pdf` references; none found.
- `npx impeccable detect menu.html / takehome.html`: each returns only the documented Lato exception.
- **Disk state**: `public/files/` currently contains `Rockland_Grub_Menu.pdf`, `Rockland_Take_Home_Menu.pdf`, `Rockland_Catering_Menu.pdf`. The take-home PDF target is present and correct. **The new Dine-In PDF (`Rockland_Dine_In_Menu.pdf`) is NOT on disk** — only the old `Rockland_Grub_Menu.pdf` is there. menu.html's two updated links will 404 until Jordan either renames the file (`mv Rockland_Grub_Menu.pdf Rockland_Dine_In_Menu.pdf`) or uploads a freshly exported Dine-In PDF.
- TODO for Jordan: rename or upload `public/files/Rockland_Dine_In_Menu.pdf` so the menu.html links resolve. The take-home and catering files are already in place; only the dine-in target is missing.

### CC-18: menu.html price cross-reference against PDF source of truth
Source: `reference/Rockland Grub Full Menu With Descriptions (1) (1) (1).pdf`, extracted via `pdftotext -layout`. Audit method: pulled every `<span class="price">` + matching `data-price` from every `.item-card`, every `data-eprices` JSON on `.item-card.entree`, and every `price:` field in the `finderData` JS object; cross-referenced each against the PDF section it belongs to.

#### Tofu/Vegetarian Entrées (9 price corrections + 2 new items)
All 9 known mismatches confirmed and fixed. Each fix touches both the visible `<span class="price">$N</span>` and the `data-price="N"` on the add-to-cart button so the cart total stays in sync:
- Drunken Noodles – Tofu: **$17 → $18**
- Baby Bok Choy – Tofu: **$17 → $18**
- Nasi Goreng – Tofu: **$17 → $19**
- Tom Yum Fried Rice – Tofu: **$19 → $20**
- Pad Graprow – Tofu: **$19 → $20**
- Red or Green Curry – Tofu: **$18 → $20**
- Panang Curry – Tofu: **$19 → $21**
- Pad Thai – Tofu: **$19 → $20**
- Coconut Garlic Rice w/ Tofu (TB / R / G): **$19 → $20**

Two missing PDF items added, placed to match PDF reading order:
- **Garlic Ramen – Vegetarian — $20 [V]** (inserted after Tom Yum Fried Rice – Tofu)
- **Jungle Curry – Vegetarian — $20 [V] [Spicy]** (inserted after Panang Curry – Tofu)

#### What the audit verified PASS — no other changes needed
- **All 15 entrée `data-eprices` JSON blocks** (Drunken Noodles, Pad Thai, Garlic Ramen, Red Curry, Green Curry, Panang Curry, Jungle Curry, Stir-Fried Mixed Veg, Baby Bok Choy, Cashew Nut Stir-Fry, Nasi Goreng, Tom Yum Fried Rice, Coconut-Garlic Rice, Pad Grapow, Ginger Sauce) × 9 proteins = **135 protein-cells, all match the PDF**. Includes correct `null` entries for proteins not offered in that style (Duck for Stir-Fried Mixed Veg / Baby Bok Choy / Cashew Nut; chicken/beef/shrimp/duck for Ginger Sauce).
- **All non-entrée sections match exactly**: Grub Buns (7), Lettuce Wraps (8), Dumplings (3), Spring Rolls (2), Tacos (7), Quesadillas (5), Tostadas (5), Empanadas (3), Street Food (16), Wings (7), Burgers (10), Soup Noodle Bowls (14), Soup Cups (7), Salads (5), Chef's Favorites (9), Sides (7), Desserts (7), Drinks (7).
- **All 6 `finderData` arrays match the PDF**: `noodles` (19), `curries` (19), `small` (41), `burgers` (12), `light` (26), `any` (15) → ~132 individual price entries, all in sync.

#### Items kept that aren't in the PDF (intentional — not flagged by user, presumed real kitchen offerings)
- **Coconut Garlic Rice w/ Tofu — Dried Red / Green Curry — $21** (Tofu/Veg). PDF lists one Coconut Garlic Rice variant for veg at $20; the "Dried Red/Green" preparation at $21 mirrors the protein-side "Dry Red/Green Curry over Garlic Ramen" $21 family. Reads as a legitimate kitchen variant.
- **Korean Beef BBQ – Portobello — $18** (Tofu/Veg). PDF doesn't list it as a Tofu/Veg entrée, but it's the vegetarian substitution for the Korean Beef BBQ Plate ($20 beef → $18 portobello). Reads as a legitimate substitute, similar to how the Portobello Sandwich substitutes for the burgers.
- **Wings — BBQ / Buffalo — $12**. PDF wing list doesn't include this exact flavor, but every other wing flavor in the PDF is $12 so the price is consistent. Reads as a kitchen-added flavor variant.

None of these were flagged for removal, so they were preserved.

#### Final state
- Tofu/Veg section: **15 items**, every visible price equals its `data-price`, zero internal mismatches.
- `npx impeccable detect menu.html`: 1 finding (documented Lato exception only).
- Inline scripts: both blocks parse cleanly via `new Function()`.
**Scope caveat**: real functional testing of click flows, scroll behaviour, Supabase round-trips, and visual rendering needs a browser. This audit covers what's verifiable from the CLI: JS syntax, asset existence, link integrity, structural wiring, and config consistency. Items marked **Needs Jordan in a browser** are real verification gaps — not regressions, but things only a human at a screen can confirm.

#### What I verified (PASS)
- [x] **JS syntax (all 11 pages)** — Extracted every inline `<script>` block (skipping `application/ld+json`) and ran each through `new Function()`. **Zero parse errors across ~2.8k lines** of inline JS (index 40, about 40, menu 502, catering 538, reservations 549, location 40, contact 34, gallery 88, takehome 196, thank-you 40, admin 730).
- [x] **getElementById target existence (all 11 pages)** — Cross-referenced every `getElementById('X')` call against every `id="X"` attribute in the same file. **Zero orphans** — 160 element lookups across the site all resolve to a DOM target. No "Cannot read properties of null" risks from this vector.
- [x] **Image-src + CSS-url() + OG-image existence** — 61 unique `public/images/...` references across the 11 pages, all but one resolve on disk. **One issue (CC-17-1, below)**.
- [x] **Internal href integrity** — 82 `*.html` href targets resolve (each public page has 9, admin has 1).
- [x] **Shared-component presence sweep** — Per-page check of 11 markers (mobile-call-bar element + JS, header-phone link, footer `tel:`, TripAdvisor `<i>` with correct brand class, AliNQuality credit link, IntersectionObserver, nav-dropdown JS, `body{overflow-x:hidden}`, `prefers-reduced-motion`, FA 6.7.2). 110 cells × 10 pages = 110 checks; only intentional absences: `reservations.html` and `gallery.html` legitimately don't use `.reveal` (everything above-fold for the form / lazy-loaded grid).
- [x] **Feature wiring (interactive pages)** — Searched for the listener/handler that powers each page's headline interaction:
  - **menu.html**: search input listener, filter buttons, order copy, order clear — all present.
  - **takehome.html**: search, filter pills, cart add, cart copy/clear — all present.
  - **catering.html**: tier tab clicks, stepper +/− buttons, `copyBtn` click, `toFormBtn` click, `cateringForm` submit, `sb.from('catering_inquiries').insert(...)`, `initEventDatePicker` IIFE — all present (CC-14 TDZ fix verified).
  - **reservations.html**: date change handler, party-button grid render, slot grid render, submit handler, `sb.from('reservations').insert(...)`, `renderMiniCal` — all present.
  - **admin.html**: `signInWithPassword`, `.tab-btn` click forEach (admin.html:466), `.channel().subscribe()` realtime, `deleteReservation`, `deleteInquiry`, status updates — all present.
- [x] **Supabase config consistency** — All three backend-touching pages (reservations.html:377, catering.html:725, admin.html:367) share the same project URL `lkslkwyphvntsfkuurar.supabase.co` and the same `sb_publishable_...` anon key. No drift, no placeholder pages left.
- [x] **Horizontal-overflow risk at 375px** — Scanned every `min-width:Npx` declaration. Only one over 375px exists (`admin.html .data-table{min-width:880px}`) and it lives inside `.table-wrap{overflow-x:auto}`, so it scrolls horizontally on phones by design. Combined with the universal `body{overflow-x:hidden}` already on all 10 public pages, no overflow risk.

#### Issues found
- [x] **CC-17-1 — Dead `<source>` reference in catering.html hero video** (FIXED): removed the `<source src="public/images/catering_hall_video.mov" type="video/quicktime">` line — the `.mov` doesn't exist on disk, only the `.mp4` does. Browsers were silently falling through to the `.mp4` (so the hero played fine everywhere), but it cost a 404 on every load. Modern Safari plays `.mp4` natively — no second codec path needed. Hero `<video>` now declares the single `.mp4` source; the JPEG `poster` + `.hero-bg` background still cover the prefers-reduced-motion + load-failure cases.

#### Needs Jordan in a browser (real functional tests I cannot perform)
- Console.error monitoring during actual page interaction (e.g., adding 10 items to the takehome cart, switching tiers rapidly in catering).
- Visual rendering: TripAdvisor glyph actually drawing on screen at 6.7.2 (the file is being loaded, the class is correct — but I cannot see pixels).
- Mobile call bar smart-sticky on a real iOS / Android device — the JS is correct and the math is sound, but rubber-banding behaviour differs between WebKit and Chromium.
- Catering inquiry form `→` Supabase round-trip (insert succeeds, row appears in admin in real time, browser notification fires when admin tab unfocused).
- Reservation booking flow → date → party → slot → submit → success card → row appears in admin with realtime pulse.
- Admin: login with a real staff account, switch tabs, hit Test Notification bell, change a reservation status via the inline `<select>`, click trash → confirm → row vanishes optimistically + Supabase row gone.
- Responsive layout at 375px: nothing visually overflows, the mobile call bar doesn't cover anything important, the nav burger expands/collapses cleanly.
- prefers-reduced-motion: open the page with the OS setting on and confirm no animations play (the universal CC-5 override covers it, but worth a sanity check).
- TripAdvisor icon — bumped CDN to 6.7.2, but icon delivery is only confirmed by actually rendering it on screen. If it still doesn't show, the next step is downloading the SVG glyph directly and inlining it rather than relying on the brands subset.

### CC-16: TripAdvisor icon fix + AliNQuality footer credit
- [x] **Font Awesome CDN bumped 6.5.0 → 6.7.2** on all 10 public pages + `admin.html`. Audit confirmed every `<i class="fab fa-tripadvisor">` already used the correct `fab` brands prefix (not `fas`); the icon failing to render at 6.5.0 is a known issue tied to that build's brands.css packaging. 6.7.2 is the current cdnjs stable and ships `fa-tripadvisor` as a working brand glyph. `menu_updatedpool.html` left alone (do-not-touch list).
- [x] **`gallery.html` + `location.html` gained `crossorigin="anonymous"`** as part of the bump — both pages were the only ones missing it before. Brings the CDN link declaration to identical-string parity across all 10 public pages (useful for future replace_all edits on this anchor).
- [x] **AliNQuality footer credit** added to `.footer-bottom` on all 10 public pages, structured as a second `<p class="footer-credit">` directly under the existing copyright line:
  - `<p class="footer-credit"><a href="https://alinquality.com/" target="_blank" rel="noopener noreferrer" class="ali-credit">Architected by AliNQuality</a></p>`
  - `target="_blank"` + `rel="noopener noreferrer"` per spec (prevents tab-nabbing + strips referrer).
  - Renders as a signature line, not a banner — `.8rem` font-size, `font-weight:500`, sits ~9px below the copyright via `margin-top:.55rem`.
- [x] **Static dual-stop hot-pink glow** on `.ali-credit`:
  - `color:#ff4fa3` (hot pink, distinctive but not loud against the dark footer).
  - `text-shadow: 0 0 8px rgba(255,79,163,.5), 0 0 16px rgba(255,79,163,.25)` — two stops give the glow a soft falloff without the "neon sign" look a single big shadow produces.
  - `letter-spacing:.3px` so the wider rendering reads as deliberate styling vs. accidental.
- [x] **Hover boost** — on `:hover`, the text-shadow blur+spread roughly doubles (`0 0 16px / 0 0 32px`) and the alpha goes from `.5/.25` → `.6/.3`, paired with an underline. Transition is `text-shadow .25s ease` — single-property, well under the 0.8s ceiling, no movement.
- [x] **`prefers-reduced-motion` respected** — the glow itself is static (no `@keyframes`, no animation), so reduced-motion users see it identically to everyone else. The universal CC-5 override already kills the .25s hover transition for those users.
- [x] **`.footer-bottom p{margin:0}`** added in the same CSS block to neutralise any inherited paragraph margin so the new credit line lands on its own row with just the intended `.55rem` gap, no compounding from a sibling `<p>` margin.
- [x] **Quality gate** — `npx impeccable detect` on all 10 public pages: only the documented Lato exception remains on each. Zero new anti-patterns from the FA bump or the footer credit.
- TODO for Jordan: hard-reload to bypass the FA stylesheet cache; the TripAdvisor `<i>` element should now render the correct brand glyph.

### CC-15: Call CTA on every public page + animation audit
- [x] **Desktop header phone link** (`.header-phone`) added inside `<nav class="nav-links">` on all 10 public pages, placed AFTER `Contact Us` so it reads as the natural last item. Markup: `<a href="tel:+18455353580" class="header-phone" aria-label="..."><i class="fas fa-phone-alt"></i><span>(845) 535-3580</span></a>`. Styled as a subtle text-with-icon (not a button) — `font-size:.88rem`, `font-weight:600`, gold icon (`var(--accent)`), color shifts to `--accent-deep` on hover. `::after{display:none !important}` suppresses the inherited `.nav-links > a::after` underline (same pattern as `.order-link`). `@media(max-width:768px){display:none}` because the mobile sticky bar takes over.
- [x] **Mobile floating Call bar** (`.mobile-call-bar` / `#mobileCallBar`) — slim fixed bar at `bottom:0`, `left:0`, `right:0`, `z-index:150`, full-width, `accent-deep` gold background + white text + gold-light icon, `padding:.7rem 1rem`. Inserted just before `</body>` on all 10 public pages. `body{padding-bottom:48px}` at `≤768px` so the bar never overlaps the final inch of content. Desktop hides it (`display:none` default; only `@media(max-width:768px)` sets it to `block`).
- [x] **Smart-sticky scroll behaviour** — IIFE `initMobileCallBar()` listens with `{passive:true}` and `requestAnimationFrame` throttling. Adds `.hide` (which applies `transform:translateY(100%)`) once `scrollY > 80` and the user is scrolling down with `diff > 4`. Removes `.hide` whenever the user scrolls up with `diff < -4`. The 80px scroll threshold means the bar always shows at the top of the page. The 4px diff threshold prevents the bar from flapping during micro-scrolls on iOS. Transition is `transform .3s ease-out` — under the 0.8s ceiling and movement-only (no width/height/padding/margin animation). Honors the universal `prefers-reduced-motion` override from CC-5.
- [x] **Footer phone is `tel:` everywhere** — re-confirmed all 10 public pages have `<p class="footer-phone"><a href="tel:+18455353580">(845) 535-3580</a></p>`. No bare-text phone numbers found in footers anywhere.
- [x] **Animation audit + cleanup** against the new "no AI-slop" ruleset:
  - **about.html** — Removed `@keyframes float` + `.grub-graphic{animation:float 3s ease-in-out infinite;will-change:transform}`. An infinite 3-second bob on a hero graphic is the canonical AI-slop tell (also banned: "no pulsing elements"); doing nothing reads as more confident.
  - **menu.html** — Removed `@keyframes heroZoom` + `.hero-bg{animation:heroZoom 30s ease-in-out infinite alternate}`. 30s exceeds the 0.8s ceiling and a slow ken-burns on a static hero is decorative motion the user explicitly didn't want. The hero now sits still.
  - **catering.html** — `.inquiry-form.flash` shortened from `animation:form-flash 1.8s ease-out` → `0.8s ease-out` to honor the 0.8s ceiling. Matching JS `setTimeout(removeClass, 2000)` shortened to `900` so the class clears just after the animation completes (no stuck `.flash` state).
  - **Kept (functional, by spec precedent)**: FontAwesome `.fa-spin` rotation on `<i class="fas fa-spinner fa-spin">` during submit/loading states across reservations + catering + admin. The spec carves out the admin pulse "because it's functional"; loading spinners get the same pragmatic carve-out — they communicate progress, they're not decoration, and they vanish as soon as the request resolves.
  - **Kept**: `.reveal` fade-up-on-scroll (opacity 0→1, translateY 28px→0, 0.6s) — explicitly in the ALLOWED list. `fadeUp .35s` for confirm cards. `slideUp .25s` for cart panels (translateY-based, not side-slide). Hover lifts `translateY(-2px / -4px)` on cards/buttons. Underline-grow on nav links. None of these trip the new rules.
- [x] **Quality gate (all 10 public pages)** — `npx impeccable detect <file>` returns only the documented Lato exception on every page. Zero new anti-patterns introduced by the CTA injection or the animation cleanup.
- TODO for Jordan: nothing required — purely additive CSS/HTML/JS, no schema changes, no env changes.

### CC-14: catering.html JS fix + styled date picker + stepped inquiry form
- [x] **TDZ root cause fixed (catering.html)** — Moved the entire `NOTES_MAX` / `notesEl` / `notesCounterEl` / `notesCountEl` / `updateNotesCounter()` block from its old position (was AFTER `syncAllSteppers(); rebuild();` near the end of the script) to BEFORE the function declarations for `activePanel`/`fmtQty`/`rebuild`. Because `rebuild()` body references `NOTES_MAX` (line: `notesField.value = summaryText.slice(0, NOTES_MAX);`) and calls `updateNotesCounter()`, invoking `rebuild()` at script-boot threw `Cannot access 'NOTES_MAX' before initialization`. That single throw aborted the rest of the `<script>` so the `copyBtn`/`toFormBtn`/submit listeners were never bound — explaining ALL of the user's symptoms (clipboard dead, "Copy to Inquiry Form" dead, builder→form sync dead, Supabase insert never fired). With the consts declared earlier, every downstream listener now binds cleanly. `updateNotesCounter()` body also gained null guards so it's safe to call before the textarea has any content.
- [x] **Clipboard copy hardened** — `copyBtn` handler now branches on `navigator.clipboard && window.isSecureContext` and falls back to a `document.execCommand('copy')` shim via a hidden `<textarea>` (`legacyCopy()`) for non-https / older-browser cases. Failure surfaces a "Copy failed" flash on the button instead of silently no-oping. Console logs the byte count before copying for debug.
- [x] **Console.log breadcrumbs added** per spec — `[catering] Copy Summary clicked`, `[catering] Copy to Inquiry Form clicked`, `[catering] form submit handler fired` at the top of each handler. Existing CC-13 logs for payload/insert/error preserved.
- [x] **Custom event-date picker** — Replaced `<input type="date">` with a calendar-popup widget. Structure: visible `.cf-date-trigger` button (icon + formatted display + caret) → popup with month-nav arrows, weekday header, 7-col date grid, and a "Clear date" link in the footer. Picked date writes into the existing hidden `#cf-date` input (`name="event_date"`) so `cfValidate()` keeps working unchanged. Disabled rules: Sun/Mon (closed days), any date < tomorrow, any date > +6 months. Prev/Next arrows auto-disable at the boundary months. Click-outside + Escape closes the popup, focus returns to the trigger after selection. Uses local-date math (no UTC drift) for ISO strings.
- [x] **Inquiry form restyled as stepped card** — Form split into 3 `.step-block` sections with `.step-h2` Playfair gold-icon headers: "1. Your contact info" (name/email/phone), "2. Event details" (date / guests / tier), "3. Message & notes" (auto-fills from builder). Section dividers via `border-bottom:1px solid var(--border-soft)`. Submit row repositioned: helper note left-aligned, "Send Inquiry" button right-aligned. Max-width bumped 780 → 820px; padding bumped to match `.reserve-card` density. `autocomplete` hints added to name/email/phone.
- [x] **Schema verification** — confirmed all payload columns (`name`, `email`, `phone`, `event_date`, `guest_count`, `package_tier`, `message`, `summary`) match the `catering_inquiries` table definition from CC-7. `phone NOT NULL` is satisfied by `phone || ''`.
- [x] **Quality gate** — `npx impeccable detect catering.html` returns only the documented Lato overused-font exception (1 finding, ignored per CLAUDE.md). `node -e "new Function(scriptSrc)"` round-trip parses the 518-line inline script cleanly — no syntax errors.

### CC-1: Design System + Retheme (instructions: CC-1-design-retheme.md)
- [x] thank-you.html — rethemed, impeccable clean (Lato exception)
- [x] contact.html — rebuilt as a "Get In Touch" landing: removed the open form (spam vector) in favour of four action cards (Reserve / Catering / Call / Visit) in a 2×2 grid, Hours card + larger 4-tile social bar (IG/FB/Yelp/TripAdvisor), Instagram-DM call-out note; impeccable clean
- [x] gallery.html — recipe applied; added gallery h2 to fix h1→h4 skip
- [x] location.html — recipe applied; catering hall placeholder grid already in place
- [x] about.html — full rewrite cream/gold + Press & Features section (RCBJ, Daily Voice, Hudson Valley Explored)
- [x] index.html — full rewrite cream/gold + What People Are Saying (4 platforms + 4 paraphrased reviews) + Featured In bar + aggregateRating/expanded sameAs

### CC-2: Dine-In Menu (instructions: CC-2-menu-fixes.md)
- [x] menu.html — full rewrite with rich features (search, filters, finder wizard, entree builder, cart); all 9 content fixes applied (Tofu/Veg section, share-plate banner, cod $22, Massaman tags, Portobello Sandwich, Chipotle Beef BBQ, Pad Thai coconut + peanut note); impeccable clean (Lato exception)

### CC-3: Take Home + Catering (instructions: CC-3-takehome-catering.md)
- [x] takehome.html — new page, 7 sections of trays with search/filter/cart/copy; full SEO + Restaurant schema; impeccable clean (Lato exception)
- [x] catering.html — rebuilt with three interactive tier tabs (Basic/Mid/Star), live quote builder + clipboard copy, inquiry form (stub action awaiting CC-4); event notes prominent; Offer schema for each tier; impeccable clean (Lato exception)

### CC-4: Reservations + Backend (instructions: CC-4-reservations-backend.md)
- [x] reservations.html — date picker, party size pills (1–10), capacity-aware time slot grid (2/4/6 col responsive), guest form, success card; reads restaurant_config and writes to `reservations` via Supabase JS client; impeccable clean
- [x] admin.html — Supabase Auth login, two tabs (Reservations / Catering Inquiries), date + status filters, three summary stats, desktop table + mobile cards, inline status `<select>` updates; **Realtime**: subscribes to INSERT on both tables, pulses new rows with gold animation, plays inline base64 WAV chime, increments per-tab "unviewed" badges, fires browser Notifications when the tab is unfocused, updates document title to `🔔 (N) Rockland Grub Admin`; live status indicator next to the user box; impeccable clean
- [x] supabase-setup.sql — three tables (reservations, restaurant_config, catering_inquiries) with indexes, RLS policies (public insert / staff update), seed config, and `ALTER PUBLICATION supabase_realtime ADD TABLE` for both write-target tables; idempotent (IF NOT EXISTS + ON CONFLICT + DO-block guards around publication adds)
- [x] catering.html — inquiry form wired to `catering_inquiries` insert; success state replaces form with inline thank-you; demo fallback when Supabase placeholder is unset
- TODO for Jordan: create Supabase project, run supabase-setup.sql, paste URL + anon key into the three pages, create staff users via Auth dashboard, disable public signup

### CC-13: Submit debug logs + admin delete
- [x] **Submit debug logs (reservations.html + catering.html + admin.html boot)** — added `console.log('[reservations|catering|admin] Supabase URL:', SUPABASE_URL, '| client:', ...)` at script boot on all three pages so Jordan can confirm the URL strings match byte-for-byte in devtools. **Never logs the anon key.** Both submit handlers now log:
  - `console.warn('[…] HONEYPOT triggered — silent success, no insert.')` when the hidden `website`/`company` field is filled
  - `console.warn('[…] TIMEGATE triggered — submit Nms after page render (need ≥3000ms).')` when the 3-second human-fill gate fires (with elapsed-ms in the message so Jordan can see how fast it was)
  - `console.log('[…] inserting payload:', payload)` immediately before the insert
  - `console.error('[…] insert FAILED:', error.code, error.message, error)` on Supabase error
  - `console.log('[…] insert OK — row:', data[0])` after success — insert now uses `.insert(payload).select()` so the returned row is logged for verification
- [x] **Most likely culprit:** the TIMEGATE (3-second human-fill gate) — Jordan testing rapidly + browser autofill can land submissions in under 3000ms. The new logs make that immediately visible. If it's a genuine issue, lower `MIN_FILL_MS` for testing; for prod, 3000ms is the right setting.
- [x] **Schema mismatch check:** if `catering_inquiries.summary` or `seats_blocked` columns weren't created (i.e., SQL not re-run after CC-7/CC-10), Supabase will return a `42703 column does not exist` error and that now surfaces in the console with the error code. Same applies if `reservations.party_size > 10` (the tighter CHECK from CC-7) gets violated — the constraint error surfaces with code.
- [x] **Admin delete buttons (admin.html)**:
  - New `buildDeleteBtn(confirmMsg, onConfirm)` helper renders a trash-icon button with `window.confirm()` gate. Confirm message includes the row's identifying info: `"Delete this reservation for {Name} on {Date}?\n\nThis cannot be undone."` (reservations) or `"Delete this catering inquiry from {Name} ({EventDate})?..."` (catering).
  - Both `renderReservations()` and `renderCatering()` now append a `buildDeleteBtn(...)` after the status `<select>` in each desktop row + each mobile card. `.status-cell` became a `flex` container so the select + trash button align cleanly with `gap:.4rem`.
  - New `deleteReservation(id)` and `deleteInquiry(id)` async functions call `sb.from(table).delete().eq('id', id)`, log success/failure, optimistically remove the matching `[data-row-id]` elements from the DOM, then call `load*()` to refresh stats. `deleteInquiry()` also calls `loadReservations()` so the seats-available card recomputes (deleting a confirmed catering event frees seats on that date).
  - CSS: `.delete-btn` is a 30×30 square with subtle border, gray icon, hover turns the border + icon red (`#c44`) with a faint red tint background. `:focus-visible` ring in matching red.
- [x] **DELETE policy on catering_inquiries** (supabase-setup.sql, section 3c) — `CREATE POLICY "Staff can delete inquiries" FOR DELETE USING (auth.role() = 'authenticated');` with matching `DROP POLICY IF EXISTS` for idempotency. The corresponding policy on `reservations` was already in place from CC-4.
- TODO for Jordan: re-run `supabase-setup.sql` to land the new DELETE policy.

### CC-12: New photos + hero video + dropdown UX fix
- [x] **About hero re-framed** — `background-position` on `.hero` changed from `center` to `center 22%` so Chef Waree's forehead-to-shoulders area shows instead of cropping to the eyes. Also added explicit `background-color:#2C2C2C` (was missing — kept as a defensive fallback if the JPG ever fails to load and to keep the detector happy with the white hero text).
- [x] **Dropdown hover-gap bridge** — across **all 10 public pages** (admin excluded — different header), added `.nav-dropdown::after{content:'';position:absolute;top:100%;left:0;right:0;height:12px}`. The bridge is a transparent 12px stripe inside `.nav-dropdown` that fills the 8px visual gap between the trigger button and the dropdown menu. Because it lives inside `.nav-dropdown`, hovering it keeps `:hover` on the parent and the menu stays open while the cursor crosses from "Menus" down to a sub-item.
- [x] **catering.html hero video** — `<video class="hero-video" autoplay muted loop playsinline preload="metadata" poster=cover_image_catering.jpeg aria-hidden="true">` with both `.mp4` and `.mov` `<source>` entries. `.hero-bg` keeps `cover_image_catering.jpeg` as the static fallback. Added `@media (prefers-reduced-motion: reduce){.hero-video{display:none}}` so reduced-motion users see only the poster image. OG image swapped to `cover_image_catering.jpeg`.
- [x] **catering.html "Our Event Space" showcase** — new `<section id="event-space">` inserted between Event Notes and Packages. Three `<figure class="venue-card">` cards (1-col mobile, 3-col ≥681px): The Main Hall (`catering_hall_image_brighter.jpeg`), Outdoor Option (`outside_catering_view.jpeg`), Room to Gather (`can_host_many_hungry_eaters.jpeg`). Each card has hover lift, descriptive caption + secondary sub-line.
- [x] **reservations.html hero** — swapped to `reservation_table_example.jpeg` (CSS, OG image, aria-label).
- [x] **contact.html hero** — swapped to `outside_view.jpeg` (CSS, OG image, aria-label).
- [x] **location.html catering hall section** — placeholder grid + "photos coming soon" note replaced with a 4-card `.spot-grid` of real images (`catering_hall_image_brighter.jpeg`, `outside_catering_view.jpeg`, `can_host_many_hungry_eaters.jpeg`, `reservation_table_example.jpeg`). Added 2 new entries to the existing dining-room spot grid using `dining_area.jpeg` (replacing `location_indoor.jpg`) and `outside_view.jpeg` (replacing `location_outdoor.jpg`).
- [x] **index.html** — "Our Food, Up Close" feature image swapped from `galleryexample.jpg` to `perfect_for_dates.jpeg` with new alt.
- [x] **gallery.html** — refactored from string-array to `{src,alt,caption}` objects so the 9 new top-level photos (different folder, descriptive alt, custom captions) render at the front of the grid before the existing `gallery_pics/` thumbnails. All images get `loading="lazy"`.
- TODO for Jordan: run `ffmpeg -i public/images/catering_hall_video.mov -c:v libx264 -crf 23 -preset medium -c:a aac -movflags +faststart public/images/catering_hall_video.mp4`. Until then the `.mov` source serves Safari and the poster image covers Chrome/Firefox.

### CC-11: Catering builder live-sync into inquiry form
- [x] **Notes cap bumped 500 → 1000** — `<textarea maxlength="1000">`, counter displays `N / 1000`, `NOTES_MAX = 1000`. The `.warn` threshold uses `NOTES_MAX * 0.9` so it auto-recalibrates to 900 chars; `.over` still fires at exactly 1000. The defensive `cfValidate()` check (`message.length > NOTES_MAX`) inherits the new cap with no change.
- [x] **Live builder → form sync** — added at the end of `rebuild()` (which already runs on every stepper / tab / pill / guest-count change). On every rebuild:
  - `#cf-tier` ← `panel.dataset.tier` (`'basic' | 'mid' | 'star'`).
  - `#cf-guests` ← the builder's `guestCount` input value.
  - `#cf-msg` ← `summaryText.slice(0, NOTES_MAX)`, followed by `updateNotesCounter()` so the char counter mirrors the new length.
  - Notes textarea is intentionally overwritten each rebuild (per spec — "update live as the user interacts"). The trade-off is documented in a comment so future-me doesn't re-litigate it.
- [x] **"Copy to Inquiry Form" button** — new `#toFormBtn` in the summary-actions row, styled `btn btn-page-outline` (gold-outline secondary) right next to the existing primary `Copy Summary`. Click handler:
  - Calls `rebuild()` once more (defensive — form is already in sync from CC-11 live sync, this is a safety net).
  - Smooth-scrolls to `#inquiry` via `scrollIntoView({ behavior:'smooth' })`.
  - Adds `.flash` class to the inquiry form, kicking off a 1.8s `form-flash` keyframe that pulses a 4px gold ring via `box-shadow`. Reflow is forced before re-adding the class so consecutive clicks re-fire the animation. Class auto-removed after 2s.
  - Moves focus to the first empty visible input (with `{preventScroll:true}` so it doesn't fight the smooth-scroll).

### CC-10: public_catering_blocks view (RLS-safe public read)
- [x] **New SQL view** `public_catering_blocks` in supabase-setup.sql (in section 4, after the catering triggers). Selects only `event_date` and `COALESCE(seats_blocked, guest_count, 0) AS seats_blocked` from `catering_inquiries WHERE status = 'confirmed' AND event_date IS NOT NULL`. Created `WITH (security_invoker = false)` so the view runs as its owner (`postgres` in Supabase) and bypasses the staff-only RLS on the underlying table. `GRANT SELECT ON public_catering_blocks TO anon, authenticated;` makes it readable to the public reservations page without exposing names / emails / phones / messages / status / id of the catering inquiries.
- [x] **reservations.html switched** — both `sb.from('catering_inquiries')...` queries (in `loadAvailabilityMap()` and `loadBookedForDate()`) now hit `sb.from('public_catering_blocks')` and select only `seats_blocked` (+ `event_date` for the bulk variant). The legacy `r.seats_blocked || r.guest_count || 0` fallback is now dead code (view's `COALESCE` guarantees non-null) and was simplified to `r.seats_blocked || 0`.
- TODO for Jordan when re-deploying: re-run `supabase-setup.sql` (it's idempotent — `CREATE OR REPLACE VIEW` covers the new addition). After re-run, the public reservations page will correctly gray out dates blocked by confirmed catering events.

### CC-9: Reservations bug fix + strip public capacity info
- [x] **Syntax error fixed** — restored `async function loadConfig(){` header. In CC-8 the Edit that inserted `loadAvailabilityMap()` + `renderMiniCal()` ate the original `async function loadConfig(){` line, leaving its body orphaned at script scope. `if (!sb) return;` with a bare `return` outside any function is a SyntaxError, which prevented the `<script>` block from parsing at all — date-change handler never bound, party buttons never wired, calendar never rendered. With the header restored the whole pipeline boots.
- [x] **Slot pills public-friendly** — `btn.textContent = fmtSlotLabel(s)`; no more `<small>X seats left</small>` or "Full" sub-text. Disabled state (CSS-driven gray-out) silently conveys unavailability.
- [x] **No "fully booked for your party size" message** — replaced with generic "No times available for this date — try another or give us a call."
- [x] **No "reserved for a private event" reveal** — catering ≥ 55 path now says "This date isn't available. Pick another or give us a call." with no mention of the underlying private booking.
- [x] **Mini calendar reduced to two visible states** — `dateStatusFor()` now returns just `{code:'open'}` or `{code:'unavailable', reason:'closed'|'full'}`. Dot rendering, `.cal-dot` classes, the limited/full distinction at render time, the tooltip with remaining-seat count, and the legend ("Open / Limited availability / Full") all removed. CSS slimmed accordingly. Available cells render in a gold-bordered card; unavailable cells gray out and become unclickable.
- [x] All detailed seat counts, "limited" indicators, and catering-block reasoning remain in admin.html.

### CC-8: Capacity-aware availability + admin notifications + PWA
- [x] **Admin confirm prompts** — `updateInquiry(row, status)` (signature changed from `(id, status)`) now prompts for `event_date` (YYYY-MM-DD) and `guest_count` (1–200) when staff moves an inquiry to `confirmed` and those fields are missing. Writes `seats_blocked = guest_count` on the update (belt-and-braces alongside the trigger from CC-7). Cancelled prompts revert the status change.
- [x] **Admin "Seats Available" stat card** — new fourth tile on the reservations view: `42/65` headline with `23 reserved · 0 catering` breakdown. Stats grid grows to 4 columns at ≥1240px. `TOTAL_CAPACITY` is loaded once from `restaurant_config` (falls back to 65). `loadReservations()` fires the catering fetch in parallel via `loadCateringBlockedFor(date)`.
- [x] **reservations.html catering subtraction** — `loadBookedForDate()` now also fetches confirmed `catering_inquiries` for the same date and stores the sum in `cateringBlocked`. `occupiedAt(slot)` adds that flat block to every slot's occupancy.
- [x] **Full-date block ≥55 seats** — when `cateringBlocked >= FULL_DATE_THRESHOLD (55)`, slot grid replaces with "Sorry — that date is reserved for a private event."
- [x] **28-day mini calendar** — week-aligned grid below the date input, starts at this week's Sunday. Pre-fetches reservations + confirmed catering for the next 35 days into `availabilityMap`. `dateStatusFor(iso)` categorises each cell: `closed` / `full` (catering ≥ 55 OR remaining < 2) / `limited` (remaining < 20) / `open`. Past dates faded, closed days dimmed, full dates struck-through. Limited cells show an amber dot, open cells a green dot. Click writes back to `dateInput` and triggers `change`; typing into the input syncs the highlighted cell via `syncMiniCalSelection()`. Legend below.
- [x] **Bell test button** in admin header — requests notification permission if needed, plays chime, fires a `🔔 Test notification` toast tagged `rg-admin-test`. Friendly fallback alerts when permission is denied / not yet granted / unsupported.
- [x] **First-login PWA note** — dismissible banner under the config-warning explaining the notification + add-to-home-screen workflow. Dismissal sticks per browser via `localStorage['rg_admin_pwa_note_dismissed']`. Wired into `onAuthed()` so it shows once after successful login; also shows immediately in demo mode.
- [x] **manifest.json + PWA meta tags** — new `manifest.json` (name "Grub Admin", `theme_color #c39b6a`, `background_color #FDF8F0`, GrubLogo icon, `display: standalone`, `start_url: /admin.html`). admin.html links the manifest + Apple touch icon + `theme-color` + `apple-mobile-web-app-*` meta so iOS adds it to the home screen cleanly.

### CC-7: Catering hardening + schema validation
- [x] **catering.html honeypot** — hidden `<input name="company">` in an off-screen container; bot-fill silently lands on the success card without inserting / stamping rate-limit.
- [x] **3-second time-gate** on form render via `CF_FORM_RENDERED_AT`; sub-3s submits routed through `cfSilentSuccess()`.
- [x] **Notes 500-char cap** — `<textarea maxlength="500">` + live `<p class="char-counter">` below, "N / 500" updating on every `input`. Warn state at 90%+ (`accent-deep` bold), error state at >=500 (red bold).
- [x] **Structured validation** in `cfValidate()` — name non-empty, email contains `@`+`.`, phone digits ≥ 7 (when present), guests 1–200, tier in `{basic,mid,star,not_sure}`, notes ≤ 500. Errors render in a new inline `<p class="form-error" id="cf-error">` instead of an `alert()`.
- [x] **60-second rate limit** via `sessionStorage['rg_last_catering_submit']`; stamped only on real success.
- [x] **supabase-setup.sql additions** (new section 4 — Validation & Triggers, REALTIME renumbered to 5, STAFF ACCOUNTS to 6):
  - `reservations.party_size` tightened from `1..20` → `1..10` (inline CHECK for fresh installs; idempotent DO-block drops old auto-named check and adds `reservations_party_size_range` NOT VALID for legacy migrations).
  - `catering_inquiries.guest_count` CHECK `IS NULL OR BETWEEN 1 AND 200`.
  - `catering_inquiries.seats_blocked INTEGER` column added (idempotent `ALTER TABLE ADD COLUMN IF NOT EXISTS`-style guard via DO block).
  - `reservations_no_past_dates_trg` — BEFORE INSERT trigger raises if `NEW.date < CURRENT_DATE`. (Chosen over a CHECK because `CHECK (date >= CURRENT_DATE)` would fail-every-future-UPDATE for stale rows — incident waiting to happen for staff editing yesterday's seating.)
  - `catering_set_seats_blocked_trg` — BEFORE INSERT/UPDATE trigger that auto-sets `seats_blocked := guest_count` when `status` becomes `'confirmed'` and `seats_blocked` hasn't been overridden by staff.

### CC-6: Reservations hardening (anti-spam + booking-window tightening)
- [x] **3-hour same-day cut-off** — `cutoffMinutes()` derives from `Date.now() + 180min`; `earliestMinDate()` returns today when at least one slot sits at-or-after the cut-off, otherwise tomorrow. Date-picker `min` is set dynamically (boot + after `loadConfig()`). `renderSlots()` filters today's slots before the cut-off and shows "We're past the 3-hour booking window…" when nothing remains. Step hint updated.
- [x] **Success message** — no email promise. Title now reads "You're all set!" with subline "Here are your reservation details:" above the details card.
- [x] **Honeypot field** — `<input name="website">` wrapped in a `position:absolute;left:-9999px` container with `aria-hidden`, `tabindex="-1"`, `autocomplete="off"`. If a bot fills it, `silentSuccess()` shows a generic confirmation card without writing to Supabase or stamping the rate-limit key.
- [x] **Time-gate** — `FORM_RENDERED_AT = Date.now()` captured on script start; submits under 3000ms route through `silentSuccess()`.
- [x] **Structured validation** — new `validateAndBuildPayload()` enforces: open day, date within `[earliestMinDate(), +60d]`, slot in `new Set(allSlots())`, party 1–10, name non-empty, phone digits ≥ 7 (regex-stripped), email (when present) must contain `@` and `.`. Slot-cut-off re-checked here in case the user holds the form past the boundary.
- [x] **60-second rate limit** — `sessionStorage['rg_last_reservation_submit']` is written only on a real successful insert. Resubmits within 60s show "Please wait Ns before submitting again." The retry-from-error path doesn't tag this key, so legitimate retries after a failure aren't penalised.

### CC-5: Post-audit fixes
- [x] OG tags added to gallery.html, location.html, menu.html, thank-you.html (all 5 properties: title/description/image/url/type; og:image points to GrubLogo.jpg)
- [x] `Menus` dropdown active state on menu/takehome/catering — `.nav-dropdown-trigger.active` + matching dropdown `<a class="active">` + CSS rules in each page
- [x] takehome.html meta description trimmed 177 → 151 chars
- [x] `:focus-visible` ring (`outline:2px solid var(--accent)` + 2px offset) on `a` and `button` in all 11 HTML files
- [x] admin.html login `<h1>Staff Login</h1>` demoted to `<h2>` so the dashboard h1 is the only top-level heading
- [x] Loading states: reservations slot grid shows spinning "Loading available times…" during Supabase fetch; admin tables render skeleton rows (with shimmer animation) during filter/refresh
- [x] reservations "Try again" button — failed inserts surface a gold-pill retry that re-runs the same payload; submit flow refactored into a shared `attemptInsert(payload)` helper
- [x] `@media (prefers-reduced-motion: reduce)` rule added to all 11 files — universally caps animation/transition duration to 0.01ms
- [x] `Gallery` link added to the footer "Explore" column on all 10 public pages (between Catering & Reservations)
- [x] `<noscript>` fallback banner on menu.html and takehome.html linking to the PDF menu

## Shared Components (must be identical across ALL pages)

### Header
- Logo left, nav links right
- "Menus" dropdown → Dine-In Menu, Take Home Trays, Catering & Events
- Links: Home, Menus▾, Reservations, Our Location, About Us, Order Online (Toast), Contact Us
- Light cream background with gold bottom border
- Mobile: hamburger menu

### Footer
- 4 columns: Address/Phone, Hours, Explore links, Social links
- Dark background (#2C2C2C), cream text (#F5EDE0)
- Social: Instagram (@grubbywaree), Facebook, Yelp, TripAdvisor

### Nav Dropdown JS (include on every page)
```javascript
// Dropdown toggle for mobile
document.querySelectorAll('.nav-dropdown-trigger').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    btn.closest('.nav-dropdown').classList.toggle('open');
  });
});
// Close dropdown when clicking outside
document.addEventListener('click', e => {
  if (!e.target.closest('.nav-dropdown')) {
    document.querySelectorAll('.nav-dropdown').forEach(d => d.classList.remove('open'));
  }
});
```

## Do NOT Touch
- `menu_updatedpool.html` — reference file, being replaced by menu.html
- `public/` folder — images and files, read-only reference
- `sitemap.xml` — update last after all pages are done

## Development refresh (2026-12-29)
- [x] Shared responsive cream/gold styling and redesigned homepage hero, visible content without scroll-triggered reveal.
- [x] Nonblocking web fonts and deferred image decoding; catering hero no longer autoplays video; build optimizes copies of photos without altering original assets.
- [x] Notification handler validates events, recipients and Resend response IDs, adds timeouts and distinguishes provider acceptance from delivery. Eight isolated unit tests pass.
- [ ] Confirm stable development deployment, all live routes, mobile layout, actual webhook execution and Resend delivery. No production changes.

## Restaurant identity and admin refresh (2026-12-29)
- Reworked all twelve HTML pages with a shared screen-only identity stylesheet, original restaurant photographs, warm paper, deep green and rust accents, direct copy, and restrained borders rather than repeated cards.
- Home leads with dine-in / takeout / event choices; menu and tray listings use ruled two-column editorial layouts; booking form comes before the reservation photo story; event, gallery, story, location and contact have purpose-specific treatments.
- Admin uses an operational navigation rail on desktop and responsive tabs on smaller screens, a clear split staff sign-in, and compact readable stats and tables. Existing role checks, IDs, handlers, API and data operations are retained. Demo data is limited to local development; a hosted connection failure shows a login error.
- Static HTML checks and inline JavaScript parsing pass on all 12 pages; notification unit tests pass 8/8. A real synthetic reservation email was confirmed in the authorized recipient's Gmail inbox. Actual database webhook-driven approvals and declines still need staff-authorized testing; no real bookings or production records were created.

- Live stable development deployment verified: all 12 pages display the new identity stylesheet, load without visible broken loaded images or horizontal overflow at a 1348px desktop viewport; menu search, order add/remove, gallery filter/lightbox, and reservation date/party/time selection tested without submitting a booking. Sign-in screen verified and protected admin dashboard hidden for signed-out visitors. Actual authenticated admin operations, real-device mobile testing, and actual database approval/decline webhook need final verification.

## January 2027 client review
- Restored cream, warm gold, and warm charcoal restaurant identity throughout public pages and admin. Full-width photograph homepage hero, plain restaurant name and two direct calls to action; no green/rust branding.
- Updated dine-in prices, protein selection matrix, recommendation prices, take-home tray prices and order list values from supplied January menus. Both new menus are available as web-optimized, searchable-layout PDFs, linked from the respective menus. Private event PDF and packages retain their separate existing prices because no replacement event menu was supplied.
- Branded customer decision emails with GRUB wordmark, Chef Waree signature, warm palette, restaurant address/phone and 12-hour clock. Spam/junk reminder moved to successful on-site reservation and catering submissions. All ten email handler tests pass.
- Owner/staff role code already supports owner invitations and staff activation. Provision owner only in the verified development Supabase project; do not store any password in this repository or touch production. At time of edit, the connected Supabase account did not have access to the existing Grub project.


### January 2 ordering and layout polish
- The original restaurant checkout is Toast, verified at https://order.toasttab.com/online/grub-719-west-nyack-road. All public header, footer, mobile, and menu order links now point directly to that checkout. The site does not take payments or transfer planning lists to Toast.
- Home hero has View the Menu, Order Online, and Reserve a Table actions. Take-home trays and both menu-list panels link to Toast as well as telephone ordering.
- Toast has scheduled pickup and maintains its own menu, prices, availability and payments. Menu price changes on this website and in PDFs do not update the Toast catalog; obtain separate owner authorization before editing the live POS.
- Shared stylesheet improved action wrapping, tablet split mastheads, safe-area mobile bar, menu-list panel scrolling, and admin text overflow.
