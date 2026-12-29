# Instrumental Media website (draft)

Static site, no build step. Open it through any static web server. Prices and terms are drafts.

| File | Purpose |
| --- | --- |
| `index.html` | Page shell: header, menu, footer |
| `app.js` | Home page, plan builder, plan recap and requests, routing |
| `plans.js` | Monthly plans, discounts, single-project price list, plan questions |
| `data.js` | Single-project packages, booking terms and questions |
| `flows.js` | The one-question-at-a-time engine and single-project estimates |
| `forms.js` | The request form used everywhere, validation and sending |
| `about.js` | About page |
| `netlify.toml` | Hosting settings |
| `legal.js` | Terms, cancellation and privacy drafts |
| `site.css`, `style.css` | Site styles; `style.css` holds the base the question pages use |
| `assets/` | AI-generated placeholder backdrops, not portfolio work |

## Changing prices

Single prices appear in `plans.js` (list, plan totals and `customPlan`), `data.js` (packages and question notes) and `flows.js` (estimates). Change all three. Plan discounts are set once, in `OFF` at the top of `plans.js`.

## Hosting and forms

Hosted on Netlify's free plan. Requests post to Netlify Forms, which stores them and emails them on.

1. In Netlify, import this repo. There is no build command; the publish directory is `.`.
2. Turn on form detection under Forms, then deploy again. Netlify only finds the form during a deploy.
3. Under Forms > Submission notifications, add an email notification for the `request` form to contact@instrumental-media.co.
4. Send a test from the live site and check that it arrives.

A visitor's email becomes the reply-to address. New form fields must also be added to the hidden form in `index.html`. Forms don't work from a local server.

## Before launch

- Approve prices, discounts and legal text; add the registered business name and effective dates.
- Confirm contact@instrumental-media.co sends and receives, and send a test request.
- Offer aerial work only once the Part 107 certificate, drone registration and insurance are held.
- Replace the placeholder backdrops with real work.
- Remove the draft labels.

The earlier design is kept on the `archive/original-site` branch.
