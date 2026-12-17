# Instrumental Media website (draft)

Static site for Instrumental Media. Not live yet.

## Pages

| File | URL on a host with clean URLs | Purpose |
| --- | --- | --- |
| index.html | / | About the company: the owner operator, a focus section per service, collaboration form |
| video-editing.html | /video-editing | Package comparison, custom pricing, same-footage bundles and email requests |
| real-estate.html | /real-estate | Convert real estate professionals: pricing, how a shoot works, booking |
| portfolio.html | /portfolio | Capabilities and past work (planned January shoots for now) |
| contact.html | /contact | General business inquiries |

The menu button lists service pages only. Planned, added only when each service launches: /film-production, /commercial, /originals. Portfolio and Contact are linked from the footer, and the person icon opens Contact.

Shared files: `css/site.css`, `js/site.js`, `assets/hero.mp4` (the background loop), `assets/headshot.jpg`.

## Logo

The IM monogram lives in `assets/logo/`: `im-mark.svg` (full colour), `im-mark-ink.svg` and `im-mark-white.svg` (one colour), `im-mark-1024.png` for social avatars, plus the browser icons (`favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`). Colours: terracotta #b5482a, ink #14212b, pool #35c3d4. Wordmark type: Archivo condensed, weight 800.

## Adding a service page

1. Copy real-estate.html as the starting point.
2. Add the page to the menu drawer on every page.
3. On index.html, copy the Focus section for it; give every second one the class `flip` so the picture alternates sides.

## Before launch

- Fill every dashed placeholder (hours, legal notices, copyright).
- Add the Part 107 certificate and insurance only once they're actually held.
- Replace the stock clip with your own footage, or keep its credit line.
- Point the booking button at the Square booking page, and the other forms at the business inbox.
