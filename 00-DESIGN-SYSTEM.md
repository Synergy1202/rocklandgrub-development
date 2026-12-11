# Rockland Grub — Design System Reference

## Project Root
`C:\Projects\grub`

## Color Palette (Cream/Gold Theme — matches print menus)

```css
:root {
  /* Backgrounds */
  --bg: #FDF8F0;              /* warm cream — page background */
  --bg-alt: #F5EDE0;          /* slightly deeper cream — alternate sections */
  --card-bg: #FFFFFF;          /* white — cards, panels */
  --surface: #FAF6EE;         /* light warm — toolbars, sticky navs */

  /* Text */
  --text: #2C2C2C;            /* primary text — dark charcoal */
  --text-secondary: #5A5A5A;  /* secondary/muted text */
  --text-light: #8A8A8A;      /* light captions, hints */

  /* Brand — Gold */
  --accent: #c39b6a;          /* primary gold — buttons, borders, icons */
  --accent-hover: #a8834f;    /* darker gold for hover states */
  --accent-light: #e4be8a;    /* light gold — ONLY on dark backgrounds, badges on dark */
  --accent-text: #8B6914;     /* WCAG AA gold for text on white/cream backgrounds */
  --accent-bg: rgba(195, 155, 106, 0.08); /* gold tint for backgrounds */
  --accent-border: rgba(195, 155, 106, 0.25); /* gold tint for borders */

  /* Header & Footer */
  --header-bg: #FFFDF9;       /* near-white cream for header */
  --header-border: rgba(195, 155, 106, 0.3); /* gold underline */
  --footer-bg: #2C2C2C;       /* MUST be dark — cream text on dark bg */
  --footer-text: #F5EDE0;     /* cream text — ONLY use on --footer-bg, never on white */

  /* Utility */
  --border: rgba(0, 0, 0, 0.08);
  --shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  --shadow-hover: 0 4px 20px rgba(0, 0, 0, 0.1);
  --radius: 10px;
}
```

## Typography

- **Headings:** `'Fraunces', serif` — weights 400, 600, 700
- **Body:** `'Source Sans 3', sans-serif` — weights 300, 400, 700
- Import: `https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Source+Sans+3:wght@300;400;500;600;700&display=swap`
- Icon library: Font Awesome 6.5 — `https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css`

## Navigation Structure

```
Logo (left) | Home | Menus ▾ | Reservations | Our Location | About Us | Order Online ↗ | Contact Us (right)
                      └── Dine-In Menu
                      └── Take Home Trays
                      └── Catering & Events
```

- "Order Online" links to Toast: `https://www.toasttab.com/grub-719-west-nyack-road`
- "Menus" is a hover/click dropdown (desktop: hover, mobile: tap to expand)
- Mobile: hamburger menu, same structure but dropdown items are indented sub-items
- Active page gets `color: var(--accent)` treatment

## Shared Header HTML (use on ALL pages)

```html
<header id="navbar">
  <div class="nav-container">
    <a href="index.html" class="logo-link">
      <img src="public/images/GrubLogo_nobg.png" class="logo" alt="Rockland Grub logo">
    </a>
    <nav class="nav-links" id="navLinks">
      <a href="index.html">Home</a>
      <div class="nav-dropdown">
        <button class="nav-dropdown-trigger">Menus <i class="fas fa-chevron-down"></i></button>
        <div class="nav-dropdown-menu">
          <a href="menu.html">Dine-In Menu</a>
          <a href="takehome.html">Take Home Trays</a>
          <a href="catering.html">Catering &amp; Events</a>
        </div>
      </div>
      <a href="reservations.html">Reservations</a>
      <a href="location.html">Our Location</a>
      <a href="about.html">About Us</a>
      <a href="https://www.toasttab.com/grub-719-west-nyack-road" class="order-link" target="_blank" rel="noopener noreferrer">
        <i class="fas fa-utensils"></i> Order&nbsp;Online
      </a>
      <a href="contact.html">Contact Us</a>
    </nav>
    <div class="burger" id="burger"><span></span><span></span><span></span></div>
  </div>
</header>
```

## Shared Footer HTML (use on ALL pages)

```html
<footer>
  <div class="footer-container">
    <div class="footer-col">
      <img src="public/images/GrubLogo_nobg.png" class="footer-logo" alt="Rockland Grub">
      <p class="footer-tagline">Asian Fusion Cuisine by Chef Waree</p>
      <p class="footer-address">719 West Nyack Rd, Suite #1<br>West Nyack, NY 10994</p>
      <p class="footer-phone"><a href="tel:+18455353580">(845) 535-3580</a></p>
    </div>
    <div class="footer-col">
      <h4>Hours</h4>
      <p>Tuesday – Saturday: 12 PM – 9 PM</p>
      <p>Sunday – Monday: Closed</p>
    </div>
    <div class="footer-col">
      <h4>Explore</h4>
      <a href="menu.html">Dine-In Menu</a>
      <a href="takehome.html">Take Home Trays</a>
      <a href="catering.html">Catering &amp; Events</a>
      <a href="reservations.html">Reservations</a>
    </div>
    <div class="footer-col">
      <h4>Connect</h4>
      <div class="social-links">
        <a href="https://www.instagram.com/grubbywaree/" target="_blank" rel="noopener" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
        <a href="https://www.facebook.com/Grubbywaree/" target="_blank" rel="noopener" aria-label="Facebook"><i class="fab fa-facebook"></i></a>
        <a href="https://www.yelp.com/biz/grub-west-nyack-2" target="_blank" rel="noopener" aria-label="Yelp"><i class="fab fa-yelp"></i></a>
        <a href="https://www.tripadvisor.com/Restaurant_Review-g48852-d12958729-Reviews-Grub-West_Nyack_New_York.html" target="_blank" rel="noopener" aria-label="TripAdvisor"><i class="fab fa-tripadvisor"></i></a>
      </div>
    </div>
  </div>
  <div class="footer-bottom">
    <p>&copy; <span id="year"></span> Rockland Grub. All rights reserved.</p>
  </div>
</footer>
```

## Review Ratings (for homepage social proof section)

| Platform    | Rating  | Count/Note          | Link |
|------------|---------|---------------------|------|
| Google     | ~4.6/5  | 743+ reviews        | Google Maps |
| Facebook   | 4.9/5   | 2,888 likes         | facebook.com/Grubbywaree |
| Yelp       | High    | 267 reviews         | yelp.com/biz/grub-west-nyack-2 |
| TripAdvisor| 4.7/5   | #3 of 37 in W.Nyack | tripadvisor.com link |

## Press & Features (for about page)

1. **Rockland County Business Journal** (Oct 2021) — "Restaurateur Builds New Culinary Dream In Old Bank Building"
   → `https://rcbizjournal.com/2021/10/19/restaurateur-builds-new-culinary-dream-in-old-bank-building/`

2. **Daily Voice** (Jan 2022) — "Eatery Offers People Place To 'Get Their Grub On' At New Rockland Locale"
   → `https://dailyvoice.com/new-york/ramapo/lifestyle/eatery-offers-people-place-to-get-their-grub-on-at-new-rockland-locale/816651/`

3. **Hudson Valley Explored** — "23+ Best Restaurants In Rockland County" (Grub included)
   → `https://hudsonvalleyexplored.com/best-restaurants-in-rockland-county/`

## Business Info (for schema.org / SEO)

- **Name:** Rockland Grub
- **Cuisine:** Asian Fusion
- **Address:** 719 West Nyack Rd, Suite #1, West Nyack, NY 10994
- **Phone:** (845) 535-3580
- **Hours:** Tue–Sat 12:00 PM – 9:00 PM, Sun–Mon Closed
- **Owner:** Chef Waree (Waree Dinsay)
- **Established:** 2015 (Pearl River), current location opened during pandemic ~2020-2021
- **Price range:** $$
- **Toast ordering:** https://www.toasttab.com/grub-719-west-nyack-road
- **Website:** https://rocklandgrubs.com
- **Instagram:** @grubbywaree
- **Facebook:** facebook.com/Grubbywaree

## Image Assets Available (public/images/)

- `GrubLogo.jpg` / `GrubLogo_nobg.png` — logo
- `Chef_Waree.jpg` / `chef_image2.png` — chef photos
- `Fine_Dine.jpg` — current hero image
- `Cooking.jpg` — kitchen/cooking shot
- `catering.png` / `catering_nobg.png` / `catering_hero.jpg` — catering imagery
- `contact_hero.jpg` — contact page hero
- `location_*.jpg` — counter, group, hero, indoor, kitchenview, outdoor
- `map_image.JPG` — static map
- `galleryexample.jpg` + `gallery_pics/` folder — gallery images
- `getgrubon.png` — promo graphic
- `Capture.JPG` — screenshot/capture

## Key Design Principles

1. **Cream/gold matches the print menus** — the physical menus use warm cream paper with gold foil accents. The site should feel like a digital extension of that.
2. **No grain/noise overlay** — flat cream backgrounds.
3. **Cards are white** with subtle shadows and optional gold accent borders on hover.
4. **Gold is the only accent color** — no blues, greens, or reds competing with it.
5. **Dark footer** creates grounding contrast at the bottom. Footer bg is ALWAYS `#2C2C2C`.
6. **Mobile-first responsive** — 680px breakpoint for mobile, 1024px for tablet.
7. **Fraunces for elegance, Source Sans 3 for readability** — same pairing as the print menus. Keep Source Sans 3 despite "overused font" linter warnings — brand consistency trumps novelty.

## WCAG Contrast Rules (CRITICAL — enforced by impeccable detector)

- **Gold text on white/cream backgrounds:** Use `--accent-text: #8B6914` (NOT `#c39b6a` or `#e4be8a` — those fail WCAG AA)
- **Gold for non-text elements** (borders, icons, buttons with white text): `#c39b6a` is fine
- **Light cream `#F5EDE0` and light gold `#e4be8a`:** ONLY use on dark backgrounds (`#2C2C2C` or darker). NEVER on white or cream.
- **Footer:** Dark bg `#2C2C2C` with cream text `#F5EDE0` — this is the one place light text is correct
- **Body text on cream/white:** Always `#2C2C2C` or `#5A5A5A`
- **Heading hierarchy:** Never skip levels (h1 → h3 without h2). Footer sections use `<h3>` not `<h4>`.
- **Transitions:** Never animate `width`, `height`, `padding`, or `margin`. Use `transform` and `opacity` only.