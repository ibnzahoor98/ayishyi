# Ayishyi (أي شي): swipe Riyadh's food, order direct

A plain HTML/CSS/JS website and web app. People search for a craving (shawarma first), swipe through dishes from Riyadh restaurants, see estimated price and calories, read and write dish reviews, save favourites, and get directions or order straight from the restaurant.

The brand is Ayishyi (ayishyi.com). In Arabic, "أي شي" means "anything", which is also the name of the default mixed deck in Explore.

## Run it

```bash
node build.mjs            # builds public/ (English) and public/ar/ (Arabic) from site-src/
npx serve public          # or any static server with clean URLs
firebase deploy           # firebase.json is ready (cleanUrls on); run `firebase use --add` first
```

## Where things live

| Path | What |
| --- | --- |
| `site-src/*.html` | Page bodies. Every text has `<span class="en">` and `<span class="ar">`. |
| `site-src/pages.json` | Per-page title, description, Arabic title/description, JSON-LD, scripts |
| `build.mjs` | Adds the head, nav and footer, writes the English pages and `/ar/...` copies, `sitemap.xml`, `robots.txt` |
| `public/js/data.js` | **The dishes and restaurants**, plus `NAFSI_CONFIG` (form endpoint, email, pricing) |
| `public/js/swipe.js` | The swipe deck (drag, buttons, arrow keys, undo) and saved "cravings" |
| `public/js/app.js` | Explore page: search, filters, dish sheet, reviews, cravings |
| `public/js/site.js` | Language switch, mobile menu, forms, toast |
| `public/css/` | `tokens.css` (colours, fonts, spacing), `base.css`, `site.css` |

Edit `site-src/`, then rebuild. Don't edit the generated `public/*.html` directly, because the next build overwrites them.

## Before launch: placeholders to replace

1. **Domain:** set to `https://ayishyi.com` in `build.mjs` (`SITE`) and `site-src/pages.json`. Point the domain at your hosting.
2. **Email:** `hello@ayishyi.com` in `privacy.html`, `terms.html` and `data.js`.
3. **Forms:** set `formEndpoint` in `public/js/data.js` (Formspree, a Firebase function, Google Apps Script…). Until then, the forms say honestly that nothing was sent and keep a copy on the visitor's device.
4. **Dishes:** the 8 entries in `data.js` use real Riyadh restaurant names from public round-ups. The **photos are Wikimedia stand-ins**, not their food, and prices and calories are rough estimates. Check each name, Arabic spelling and branch area. Replace the photos as restaurants claim their pages.
5. **Legal:** `terms.html` and `privacy.html` are a sound starting template (PDPL, Riyadh courts). Have a Saudi lawyer review them, and add your company's legal name and CR number.
6. **Order button:** shows "not on Ayishyi yet" until a dish has a restaurant contact. Add `whatsapp: "9665xxxxxxxx"` to a dish and wire it in `app.js` (`data-order`).

## Important: collecting restaurant data from Google Maps

Google's Maps Platform terms don't allow scraping Google Maps, or storing and re-publishing Places content (reviews, photos, ratings) outside the allowed caching rules. Places API doesn't return menus either. Safer routes:

- Use Places API only to show a restaurant's name, location and a link, within its terms.
- Get menus, prices and photos from the restaurants themselves (the free first-100 offer is your hook), or from their own public websites with permission.
- Keep your own reviews (the dish reviews in the app) rather than copying Google's.

## Photo credits

Stand-in photos from Wikimedia Commons, credited in the footer: Andy Li (CC0), Tet (CC0), Vis M (CC BY-SA 4.0), Dr. Chinchu C. (CC BY 4.0), P1898 (CC BY 4.0).
