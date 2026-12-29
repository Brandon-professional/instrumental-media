# Instrumental Media website (draft)

Static site, no build step. Open it through any static web server. Not live yet: prices and terms are drafts, and the forms don't send anything.

| File | Purpose |
| --- | --- |
| `index.html` | Page shell: header, menu, footer |
| `app.js` | Home page, plan builder, plan recap and requests, routing |
| `plans.js` | Monthly plans, discounts, single-project price list, plan questions |
| `data.js` | Single-project packages, booking terms and questions |
| `flows.js` | The one-question-at-a-time engine and single-project estimates |
| `legal.js` | Terms, cancellation and privacy drafts |
| `site.css`, `style.css` | Site styles; `style.css` holds the base the question pages use |
| `assets/` | AI-generated placeholder backdrops, not portfolio work |

## Changing prices

Single prices appear in `plans.js` (list, plan totals and `customPlan`), `data.js` (packages and question notes) and `flows.js` (estimates). Change all three. Plan discounts are set once, in `OFF` at the top of `plans.js`.

## Before launch

- Approve prices, discounts and legal text; add the registered business name and effective dates.
- Decide the terms for leaving a 3-month plan early.
- Connect the request forms and add contact details.
- Offer aerial work only once the Part 107 certificate, drone registration and insurance are held.
- Replace the placeholder backdrops with real work.
- Remove the draft labels.

The earlier design is kept on the `archive/original-site` branch.
