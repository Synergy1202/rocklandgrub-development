# CC-1: Design System + Retheme Existing Pages

## Context
You are working on `C:\Projects\grub` — the Rockland Grub restaurant website (rocklandgrubs.com). This is a static HTML site for Chef Waree's Asian-fusion restaurant in West Nyack, NY.

**Read `00-DESIGN-SYSTEM.md` first** — it contains the full color palette, typography, shared header/footer HTML, nav structure, review ratings, press links, and image asset inventory.

## Objective
Retheme all existing pages from the current dark theme (black bg, charcoal header) to a warm cream/gold theme that matches the restaurant's print menus. Establish the shared header/footer/nav across all pages.

## Pages to Update (in order)

### 1. `thank-you.html` (simplest — start here to establish pattern)
- Replace all inline CSS with cream/gold theme from design system
- Replace header/nav with shared header from design system (including Menus dropdown)
- Replace footer with shared footer from design system
- Keep the thank-you message content

### 2. `contact.html`
- Retheme to cream/gold
- Replace header/footer with shared components
- Keep contact form and info — just restyle cards to white with gold accents

### 3. `gallery.html`
- Retheme to cream/gold
- Replace header/footer
- Keep gallery grid — restyle image cards to white bg with subtle shadow

### 4. `location.html`
- Retheme to cream/gold
- Replace header/footer
- Keep all location photos and info
- Add a placeholder section: `<!-- CATERING HALL PHOTOS — photos coming soon -->` with a grid layout ready for 4-6 images

### 5. `about.html`
- Retheme to cream/gold
- Replace header/footer
- Keep Chef Waree's story content
- **ADD a "Press & Features" section** at the bottom with these linked articles:
  - Rockland County Business Journal (Oct 2021): "Restaurateur Builds New Culinary Dream In Old Bank Building" → https://rcbizjournal.com/2021/10/19/restaurateur-builds-new-culinary-dream-in-old-bank-building/
  - Daily Voice (Jan 2022): "Eatery Offers People Place To 'Get Their Grub On' At New Rockland Locale" → https://dailyvoice.com/new-york/ramapo/lifestyle/eatery-offers-people-place-to-get-their-grub-on-at-new-rockland-locale/816651/
  - Hudson Valley Explored: "23+ Best Restaurants In Rockland County" → https://hudsonvalleyexplored.com/best-restaurants-in-rockland-county/
- Style press links as elegant cards with the publication name, article title, and an external link icon

### 6. `index.html` (most complex — do last)
- Full retheme to cream/gold
- Replace header/footer with shared components
- Keep hero section but update overlay/text colors for cream theme (hero image stays dark, so white text with dark overlay is fine — but the sections below should be cream)
- **ADD a "What People Are Saying" social proof section** with:
  - Platform rating badges: Google 4.6★ (743+ reviews), Facebook 4.9★, Yelp (267 reviews), TripAdvisor 4.7★ (#3 in West Nyack)
  - 3-4 short review excerpts (keep under 15 words each, paraphrased):
    - "Best Asian restaurant in Rockland — even my Greek Grandpa loves it"
    - "A hidden treasure of West Nyack. Best food in Rockland County"
    - "Grub is that reliable favorite — always fresh, flavorful, family-approved"
    - "Spontaneous date night — amazing food, top-notch service, cozy atmosphere"
  - These are paraphrased summaries, NOT direct quotes. Do not use quotation marks.
  - Link each platform badge to its review page
- **ADD a "Featured In" press bar** — logos or names of: Rockland County Business Journal, Daily Voice, Hudson Valley Explored — each linking to their article
- Update schema.org to add `aggregateRating` and expanded `sameAs` links

## Shared CSS Patterns

### Header Styles
```css
header {
  position: sticky; top: 0; z-index: 200;
  background: var(--header-bg);
  border-bottom: 1px solid var(--header-border);
  padding: 0 1.5rem;
  backdrop-filter: blur(8px);
}
/* Nav link hover: gold underline */
.nav-links a:hover, .nav-links a.active { color: var(--accent); }
.nav-links a::after {
  content: ''; position: absolute; left: 0; bottom: -3px;
  width: 0; height: 2px; background: var(--accent); transition: width .25s;
}
.nav-links a:hover::after { width: 100%; }

/* Dropdown */
.nav-dropdown { position: relative; }
.nav-dropdown-menu {
  display: none; position: absolute; top: 100%; left: 0;
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: var(--radius); box-shadow: var(--shadow);
  min-width: 200px; padding: .5rem 0; z-index: 210;
}
.nav-dropdown:hover .nav-dropdown-menu,
.nav-dropdown.open .nav-dropdown-menu { display: block; }
.nav-dropdown-menu a {
  display: block; padding: .6rem 1.2rem; color: var(--text);
  transition: background .2s;
}
.nav-dropdown-menu a:hover { background: var(--accent-bg); color: var(--accent); }
```

### Button Styles
```css
.btn {
  display: inline-flex; align-items: center; gap: .5rem;
  padding: .75rem 1.8rem; border-radius: 6px; font-weight: 600;
  text-transform: uppercase; letter-spacing: .5px; font-size: .9rem;
  transition: all .25s; border: 2px solid var(--accent);
  background: var(--accent); color: #fff;
}
.btn:hover { background: var(--accent-hover); border-color: var(--accent-hover); transform: translateY(-2px); }
.btn-outline { background: transparent; color: var(--accent); }
.btn-outline:hover { background: var(--accent); color: #fff; }
```

### Card Styles
```css
.card {
  background: var(--card-bg); border-radius: var(--radius);
  box-shadow: var(--shadow); padding: 1.5rem;
  transition: transform .3s, box-shadow .3s;
}
.card:hover { transform: translateY(-4px); box-shadow: var(--shadow-hover); }
```

## Important Notes
- Every page is self-contained (inline `<style>` and `<script>`) — there is no shared CSS file. Keep this pattern.
- The nav dropdown needs JavaScript for mobile (tap to toggle `.open` class). Add this to every page's `<script>` block.
- Keep all existing schema.org JSON-LD blocks — just update them.
- Keep all existing `<meta>` SEO tags — just verify they're correct.
- `menu_updatedpool.html` is handled by CC-2. Do NOT touch it.
- `menu.html` content will be replaced by menu_updatedpool.html content — you can retheme the shell but CC-2 handles the content.
- `catering.html` is being rebuilt by CC-3. Do NOT touch it.
- Footer year: `document.getElementById('year').textContent = new Date().getFullYear();`