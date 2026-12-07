# CC-2: Dine-In Menu — Content Fixes + Retheme

## Context
You are working on `C:\Projects\grub\menu.html` — the dine-in menu for Rockland Grub (rocklandgrubs.com). The content of `menu_updatedpool.html` has been copied into `menu.html`. This file has rich interactive features: search, dietary filter pills, entree protein selector/builder with JSON pricing, order cart with clipboard, dish finder wizard, sticky quick-nav with scroll spy, mobile section collapse, and reveal animations.

**Read `00-DESIGN-SYSTEM.md` first** — it contains the full color palette, typography, shared header/footer, and nav structure.

## Two Jobs

### Job 1: Apply 9 Content Fixes

These corrections come from the audited source-of-truth menu. Apply them precisely.

**Fix 1 — Add Tofu/Vegetarian Entrées Section (13 items)**
Add a new `<section id="tofu-veg" class="menu-section reveal">` for Tofu & Vegetarian Entrées. These are FIXED-PRICE items (not part of the entree builder/protein selector). Add these as regular item-cards:

| Dish | Price | Tags |
|------|-------|------|
| Drunken Noodles – Tofu | $17 | V |
| Stir-Fried Mixed Vegetables – Tofu | $17 | V |
| Baby Bok Choy – Tofu | $17 | V |
| Stir-Fried Cashew Nuts – Tofu | $19 | V, Nuts |
| Nasi Goreng – Tofu | $17 | V, Egg |
| Tom Yum Fried Rice – Tofu | $19 | V |
| Pad Graprow – Tofu | $19 | V, Spicy, Egg |
| Red or Green Curry – Tofu | $18 | V, Coconut |
| Panang Curry – Tofu | $19 | V, Coconut, Nuts |
| Pad Thai – Tofu | $19 | V, Egg, Coconut |
| Coconut Garlic Rice w/ Tofu (Thai Basil / Red / Green Curry) | $19 | V, Coconut |
| Coconut Garlic Rice w/ Tofu (Dried Red / Green Curry) | $21 | V, Coconut |
| Korean Beef BBQ – Portobello | $18 | V |

Place this section AFTER the existing entree sections and BEFORE Chef's Favorites. Add "Tofu/Veg" to the quick-nav strip. Each card should have an `+ Add` button wired to the cart, and `data-tags` for dietary filtering.

**Fix 2 — Add Share Plate Note ($5.95)**
Add a visible note/banner in the entrées area or at the top of the entree builder:
"Share Plate: Add a share plate to any entrée for $5.95"
Style as a subtle info banner with gold accent.

**Fix 3 — Fix Drunken Noodles Cod Price in Entree Builder JSON**
In the `data-eprices` attribute for Drunken Noodles (entree builder card), change the `cod` price from `21` to `22`.

**Fix 4 — Add Missing Tags to Massaman Beef Curry**
Find the Massaman Beef Curry item card. Add `Coconut` and `Nuts` to its `data-tags` attribute. Add the corresponding badge spans to its display.

**Fix 5 — Rename "Portobello Burger" → "Portobello Sandwich"**
Find the item card with "Portobello Burger" in the burgers section. Change the name to "Portobello Sandwich" in both the `<h4>` display text AND the `data-name` attribute on its Add button.

**Fix 6 — Rename "Chipotle BBQ Beef" → "Chipotle Beef BBQ"**
This name appears in MULTIPLE sections: Tacos, Quesadillas, and Tostadas. Search for ALL instances of "Chipotle BBQ Beef" and change to "Chipotle Beef BBQ" — in display text, data-name attributes, and the finder wizard data if present.

**Fix 7 & 8 — Wings: Keep As-Is**
The BBQ/Buffalo Wings items and the "Regular, Boneless, or Cauliflower" subtitle are confirmed per the source of truth. Do NOT modify them.

**Fix 9 — Pad Thai Coconut Allergen Note**
Find ALL Pad Thai item cards (there may be multiple — in regular menu AND entree builder). Add `Coconut` to `data-tags`. Add the Coconut badge. Also add a note in the description: "Side of Peanut (optional)" if not already present.

### Job 2: Retheme to Cream/Gold

Convert the dark theme to the cream/gold design system. Key changes:

```
--bg: #050505           →  #FDF8F0
--primary: #1e2d35      →  #FFFDF9
--card: #0f0f0f         →  #FFFFFF
--card2: #161616        →  #FFFFFF
--surface: #121c21      →  #FAF6EE
--white: #fff           →  #2C2C2C  (text is now dark)
--muted: rgba(255,255,255,.55)  →  rgba(44,44,44,.55)
--dimmed: rgba(255,255,255,.2)  →  rgba(44,44,44,.2)
```

Specific retheme tasks:
- **Remove the grain/noise overlay** (`body::before` with the SVG turbulence filter) — delete entirely
- **Header:** Light cream bg with gold bottom border (from design system)
- **Replace header HTML** with the shared header from the design system (Menus dropdown, Reservations link, etc.)
- **Replace footer HTML** with the shared footer from the design system
- **Quick-nav bar:** Light cream/surface bg, gold active indicator
- **Cards:** White background, subtle shadow, gold border on hover
- **Badges:** Keep gold-tinted badges but ensure contrast on light background
- **Search input:** Light bg with subtle border (not dark transparent)
- **Filter pills:** Light bg, gold when active
- **Entree builder:** Light panel with gold accent border
- **Order cart panel:** Light bg with gold accents
- **Back-to-top button:** Gold bg with dark icon
- **Hero section:** Can stay dark (image with overlay) — the contrast works as an opening splash before the cream content below
- **All text:** Flip from white-on-dark to dark-on-cream. Search for hardcoded `color: #fff` or `color: white` or `color: var(--white)` and update accordingly

## Order Cart / Clipboard Feature
This is the key interactive feature. Keep it working exactly as-is — just retheme it. The cart allows users to:
1. Hit `+ Add` on any dish
2. Build a list in the slide-out panel
3. Copy the list to clipboard (formatted with prices + total + phone number)
4. Call to order or show the server

The "Copy List" button generates text like:
```
Rockland Grub Order
──────────────────────────────
2× Drunken Noodles w/ Chicken  $36.00
1× Grub Bun – Korean Beef BBQ  $12.00
──────────────────────────────
Estimated Total: $48.00

Call to order: 845-535-3580
```

## Finder Wizard Data
The dish finder wizard at the bottom of the page has hardcoded JSON data. If any of the 9 fixes above affect items in the finder data (especially Fix 3 Cod price, Fix 4 Massaman tags, Fix 5 Portobello name, Fix 6 Chipotle name, Fix 9 Pad Thai tags), update the finder data too.

## Testing Checklist
After making changes, verify:
- [ ] Search finds items by name and ingredient
- [ ] Dietary filters (V, GF, Nuts, Egg, Coconut, Spicy) correctly show/hide cards
- [ ] Entree builder protein selector updates all entree prices
- [ ] Cod Drunken Noodles shows $22 (not $21)
- [ ] Order cart: add, remove, clear, copy-to-clipboard all work
- [ ] Quick-nav scroll spy highlights correct section
- [ ] Mobile: sections collapse/expand, burger menu works
- [ ] New Tofu/Veg section appears in quick-nav and has working cards
- [ ] Massaman Beef Curry shows Coconut + Nuts badges and filters correctly
- [ ] "Portobello Sandwich" appears (not "Portobello Burger")
- [ ] "Chipotle Beef BBQ" appears everywhere (not "Chipotle BBQ Beef")