# CC-3: Take Home Trays (New) + Catering/Events (Rebuild)

## Context
You are working on `C:\Projects\grub`. Building two new pages from scratch using the cream/gold design system.

**Read `00-DESIGN-SYSTEM.md` first** — it contains the full color palette, typography, shared header/footer, and nav structure.

**Reference `menu.html`** (or `menu_updatedpool.html`) for the interactive patterns: search, dietary filters, order cart/clipboard, section nav, scroll spy, mobile collapse, reveal animations. Replicate these patterns in both new pages.

---

## Page 1: `takehome.html` — Take Home Trays Menu

### Overview
Family-style half trays for takeout/pickup. All prices are per-tray. Entrée trays serve 4–6 people. This data comes from the audited/locked Take Home Trays PDF (all corrections applied).

### Interactive Features to Include
- **Sticky section nav** (horizontal scrolling strip like dine-in menu)
- **Search** (search dishes by name/description)
- **Dietary filter pills** (V, GF, Nuts, Egg, Coconut, Spicy)
- **Order cart with clipboard** — same as dine-in: + Add buttons, slide-out panel, copy-to-clipboard
- **"Call to Order" CTA** — prominent banner: "Call (845) 535-3580 to place your tray order"
- **Important notices** displayed prominently:
  - "Half tray portions. Entrée trays serve approximately 4–6 people."
  - "Allow 24–48 hours for tray orders."
- **Download PDF link** — link to `public/files/Rockland_Grub_Menu.pdf` (or a take-home-specific PDF if added later)
- Mobile section collapse on tap

### Menu Data — ALL ITEMS

#### Section: Appetizer Trays

**Dumplings, 30 Pieces** (Available fried or steamed)
| Item | Price | Tags |
|------|-------|------|
| Chicken Dumplings | $45 | |
| Shrimp Dumplings | $48 | |
| Vegetable Dumplings | $44 | V |

**Spring Rolls, 30 Pieces** (Crispy fried spring rolls, perfect for sharing)
| Item | Price | Tags |
|------|-------|------|
| Vegetable Spring Rolls | $45 | V |
| Shrimp Spring Rolls | $48 | |

**Wings**
| Item | Price | Tags |
|------|-------|------|
| Regular Bone-In Wings, 30 Pieces | $48 | |
| Boneless Wings, 60 Pieces | $45 | |
| Cauliflower Wings | $40 | V |

Descriptions:
- Bone-In: Classic bone-in wings served tray-style.
- Boneless: Boneless chicken bites served tray-style.
- Cauliflower: Crispy cauliflower bites served as a vegetarian wing-style tray.

**Empanadas, 12 Pieces**
| Item | Price | Tags |
|------|-------|------|
| Cheese Steak Empanadas | $42 | |
| Buffalo Chicken Empanadas | $40 | |
| Curried Chicken Empanadas | $40 | |

**Lettuce Wraps, 12 Pieces** (Crisp lettuce leaves served with your selected filling and house toppings)
| Item | Price | Tags |
|------|-------|------|
| Smack Chicken | $35 | |
| Smack Shrimp | $38 | |
| Chicken Satay | $38 | Nuts |
| Tofu Satay | $35 | V, Nuts |
| Spicy Thai Tofu | $33 | V, Nuts, Spicy |
| Spicy Thai Chicken | $35 | Nuts, Spicy |
| Korean Beef | $42 | |
| Portobello Bulgogi | $33 | V |

#### Section: Grub Buns
**Grub Buns, 12 Pieces** (Steamed bao buns filled with your selected protein or vegetable option)
| Item | Price | Tags |
|------|-------|------|
| Smack Chicken | $52 | |
| Smack Shrimp | $54 | |
| Chicken Satay | $54 | Nuts, Coconut |
| Tofu Satay | $50 | V, Nuts, Coconut |
| Korean Beef | $57 | |
| Portobello Bulgogi | $50 | V |

#### Section: Tacos
**Tacos, 12 Pieces** (Asian-Latin taco trays with house toppings)
| Item | Price | Tags |
|------|-------|------|
| Korean Beef | $57 | |
| Chipotle Beef | $57 | |
| Shrimp | $54 | |
| Cod | $55 | |
| Chicken | $52 | |
| Portobello | $50 | V |

#### Section: Sliders & Fingers
**Sliders, 12 Pieces**
| Item | Price | Tags |
|------|-------|------|
| Beef Mini Burgers | $50 | |
| Chicken Parm Sliders | $48 | |

**Fingers & Fries**
| Item | Price | Tags |
|------|-------|------|
| Chicken Fingers with Fries or Rice | $42 | |

#### Section: Entrée Trays
(Each tray serves approximately 4–6 people)

**Drunken Noodles** (Choose Lo Mein or Rice Noodles. Stir-fried noodles with vegetables and savory house sauce.)
| Protein | Price | Tags |
|---------|-------|------|
| Chicken | $56 | |
| Beef | $60 | |
| Shrimp | $59 | |
| Vegetarian | $52 | V |

**Nasi Goreng** (Indonesian-style fried rice topped with four fried eggs.)
| Protein | Price | Tags |
|---------|-------|------|
| Chicken | $58 | Egg |
| Beef | $62 | Egg |
| Shrimp | $60 | Egg |
| Vegetarian | $55 | V, Egg |

**Tom Yum Fried Rice** (Chef Waree's dried Tom Yum mix fried rice. A highly recommended house favorite.)
| Protein | Price | Tags |
|---------|-------|------|
| Chicken | $60 | |
| Beef | $65 | |
| Shrimp | $62 | |
| Vegetarian | $58 | V |

**Red or Green Curry** (Curry with coconut milk, served with white jasmine rice.)
| Protein | Price | Tags |
|---------|-------|------|
| Chicken | $60 | Coconut |
| Beef | $65 | Coconut |
| Shrimp | $62 | Coconut |
| Vegetarian | $58 | V, Coconut |

**Pad Graprow** (Thai basil stir-fry topped with four fried eggs.)
| Protein | Price | Tags |
|---------|-------|------|
| Chicken | $58 | Spicy, Egg |
| Beef | $62 | Spicy, Egg |
| Shrimp | $60 | Spicy, Egg |
| Vegetarian | $55 | V, Spicy, Egg |

**Cashew Nuts Stir Fried** (One of Grub's newer favorites: salty, sweet, and tangy. Served with white jasmine rice.)
| Protein | Price | Tags |
|---------|-------|------|
| Chicken | $60 | Nuts |
| Beef | $65 | Nuts |
| Shrimp | $62 | Nuts |
| Vegetarian | $58 | V, Nuts |

**Coconut Garlic Rice with Chicken** (Crispy or grilled chicken served with coconut-garlic rice, steamed broccoli, and carrots.)
| Sauce | Price | Tags |
|-------|-------|------|
| Teriyaki | $58 | Coconut |
| Chipotle | $58 | Coconut |
| Peanut Satay Sauce | $60 | Coconut, Nuts |

**Coconut Garlic Rice with Graprow Sauce** (Coconut-garlic rice served with Thai basil sauce.)
| Protein | Price | Tags |
|---------|-------|------|
| Chicken | $58 | Coconut, Spicy |
| Beef | $62 | Coconut, Spicy |
| Shrimp | $60 | Coconut, Spicy |
| Vegetarian | $55 | V, Coconut, Spicy |

**Coconut Garlic Rice with Dried Red or Green Curry** (Coconut-garlic rice served with dried red or green curry sauce.)
| Protein | Price | Tags |
|---------|-------|------|
| Chicken | $60 | Coconut |
| Beef | $64 | Coconut |
| Shrimp | $62 | Coconut |
| Vegetarian | $58 | V, Coconut |

#### Section: Vegetable & Salad Trays

| Item | Price | Tags |
|------|-------|------|
| Stir-Fried Mixed Vegetables Tray | $50 | V |
| Bok Choy Bowl with King Oyster Mushrooms | $52 | V |
| Papaya Salad | $38 | Nuts |
| Kani Salad | $35 | |
| Baby Kale Caesar | $45 | |
| Arugula, Pear & Goat Cheese | $47 | |
| Ahi Tuna Salad | $55 | |

#### Section: Sides & Add-Ons

| Item | Price | Tags |
|------|-------|------|
| Jasmine Rice | $20 | V |
| Coconut-Garlic Rice | $25 | V, Coconut |
| Steamed Vegetables | $25 | V |
| Grilled Chicken Tray | $40 | |
| Crispy Chicken Tray | $40 | |
| Sauces, 8 oz | $8.50 each | |

Sauce options: Smack, Spicy Thai, Peanut Satay, Chipotle BBQ, Garlic Aioli, Teriyaki, and Thai Basil.

### SEO
- Title: "Take Home Trays – Rockland Grub | Family-Style Asian Fusion, West Nyack NY"
- Meta description: "Order Rockland Grub's Take Home Trays — family-style half trays of Asian-fusion favorites serving 4–6 people. Dumplings, wings, entrée trays, salads and more. Call (845) 535-3580."
- Canonical: `https://rocklandgrubs.com/takehome.html`
- Include Restaurant schema.org JSON-LD

---

## Page 2: `catering.html` — Private Events & Catering (Rebuild)

### Overview
Replace the current catering.html entirely. The new page showcases three event package tiers + add-ons + a catering inquiry form. Data comes from the audited/locked Catering PDF.

### Structure

#### Hero Section
"Host Your Event at Rockland Grub" with a catering hero image (`public/images/catering_hero.jpg`).

#### Event Notes (prominent banner below hero)
- Event pricing is listed **per person**.
- Entrée and starter selections are chosen from the package options listed below.
- **20% gratuity** is automatically added to private events.
- A **non-refundable deposit** is required when booking an event.
- For buffet-style events, please inquire with management.
- All event packages include **coffee, tea, and soda**.

#### Package Tiers (interactive tabs or toggle cards)
Users can switch between the three tiers to compare. Show one at a time with tabs, or show all three as expandable accordion cards.

**The Basic Event — $50/person**
- Starter: Arugula, Pear & Goat Cheese Salad
- Grub Buns or Lettuce Wraps (Choose 2): Smack Chicken, Smack Shrimp, Korean Beef, Portobello Bulgogi [V], Chicken Satay [Nuts], Tofu Satay [V, Nuts]
- Entrées (Choose 2): Nasi Goreng [Egg], Drunken Noodles, Coconut-Garlic Rice w/ Grilled or Crispy Chicken [Coconut], Red or Green Curry [Coconut], Pad Graprow / Thai Basil Stir-Fry [Spicy, Egg]
- Add-Ons ($5/person each): Spring Rolls, Dumplings, Fried Calamari, Fingers and Fries, Empanadas, Sliders, Soups, Tacos
- Dessert Assortment: $6/person

**The Mid Level Event — $65/person**
- Starters: Pear, Arugula & Goat Cheese Salad
- Grub Buns or Lettuce Wraps (Choose 2): same options as Basic
- Additional Starter Choices: Dumplings, Spring Rolls
- Entrées (Choose 3): Nasi Goreng [Egg], Drunken Noodles, Coconut-Garlic Rice w/ Grilled or Crispy Chicken [Coconut], Red or Green Curry [Coconut], Pad Graprow / Thai Basil Stir-Fry [Spicy, Egg], Pad Thai [Coconut, Egg], Stir-Fried Mixed Vegetables [V], Korean Beef BBQ
- Add-Ons ($5/person each): Fried Calamari, Fingers and Fries, Empanadas, Sliders, Soups, Tacos
- Dessert Assortment: $6/person

**The Star Event — $75/person**
- Starters: Pear, Arugula & Goat Cheese Salad + Papaya Salad [Nuts]
- Grub Buns or Lettuce Wraps (Choose 2): same options as Basic
- Additional Starter Choices: Dumplings, Spring Rolls, Tacos
- Entrées (Choose 4): Nasi Goreng [Egg], Drunken Noodles, Garlic Ramen, Coconut-Garlic Rice w/ Grilled or Crispy Chicken [Coconut], Red or Green Curry [Coconut], Pad Graprow / Thai Basil Stir-Fry [Spicy, Egg], Pad Thai [Coconut, Egg], Stir-Fried Mixed Vegetables [V], Korean Beef BBQ, Massaman Beef [Coconut, Nuts], Roti Canai Chicken
- Add-Ons ($5/person each): Fried Calamari, Fingers and Fries, Empanadas, Sliders, Soups
- Dessert Assortment: $6/person

**Beverage Add-Ons** (all tiers):
- Beer & Wine Add-On: $20/person (2 hours unlimited)
- Thai Iced Tea or Thai Iced Coffee: $3/person

**Buffet Events**: For buffet-style events, please inquire with management.

#### Package Builder with Clipboard
Let users interactively select a tier, pick their starters/entrées/add-ons, then copy a summary to clipboard for calling in. This is a simplified version of the dine-in order cart — it generates a text summary like:

```
Rockland Grub — Event Inquiry
──────────────────────────────
Package: The Star Event ($75/person)
Est. Guests: 30

Starters: Smack Chicken Buns, Korean Beef Buns
Entrées: Drunken Noodles, Pad Thai, Red Curry, Korean Beef BBQ
Add-Ons: Empanadas, Soups
Beverages: Beer & Wine ($20/pp), Thai Iced Coffee ($3/pp)
Dessert: Yes ($6/pp)
──────────────────────────────
Est. Total: $3,120 (before gratuity)
20% gratuity applies.

Call to discuss: (845) 535-3580
```

#### Catering Inquiry Form
Below the package builder:
- Fields: Name, Email, Phone, Preferred Event Date, Estimated Guest Count, Package Tier (dropdown: Basic/Mid/Star/Not Sure), Message/Notes
- Submit button → for now, just `action="https://formsubmit.co/YOUR_EMAIL"` or a placeholder `action="#"` with a note `<!-- TODO: Wire to Supabase edge function -->`
- On submit → redirect to thank-you.html or show inline success message
- Note below form: "We'll confirm your event details within 24 hours."

### SEO
- Title: "Private Events & Catering – Rockland Grub | Asian Fusion, West Nyack NY"
- Meta description: "Host your next event at Rockland Grub. Choose from three catering packages ($50–$75/person) featuring Asian-fusion starters, entrées, and add-ons. Call (845) 535-3580."
- Canonical: `https://rocklandgrubs.com/catering.html`

### Important Notes
- Use shared header/footer from the design system
- Cream/gold theme throughout
- The catering inquiry form backend will be wired by CC-4 — just build the frontend with a placeholder action