# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Price-curious people who want to test and sharpen their sense of what everyday groceries actually cost right now. For many of them the question is cost of living: "do I really know what a week's shop costs?" When more countries arrive, comparing what the same kind of cart costs in different places becomes part of the appeal.

Other ways in (sending a friend a seeded cart, a quick round on a phone) happen and the product supports them, but they are secondary to this audience.

## Product Purpose

A small browser game. A shopping cart fills up with 6–14 everyday groceries. The player guesses the total, and a receipt reveals the real total, the score and how far off the guess was. It exists to make grocery prices concrete and testable instead of a vague feeling. Success means a player leaves with a better-calibrated sense of prices and wants another cart.

## Positioning

- You guess the whole cart, not one item, because that is the number people actually face at the register.
- Prices are real and sourced, with an as-of month and source shown on the page. They are not invented game values.
- Every cart comes from a seed in the URL (`#seed=…`), so a given cart is the same for everyone who opens the link.

## Operating Context

- One round: items drop into the cart → the player types a guess in the local currency → a receipt prints with the total count-up, score out of 100, a tier (Bullseye / Close / Ballpark / Way off) and "You were X% under/over" → Next cart.
- Score is 100 for an exact guess, falling linearly to 0 at 50% off.
- Best and average scores are kept per country in this browser only (localStorage).
- "Copy link to this cart" shares the seeded URL.
- Played on desktop and mobile browsers. Guess input accepts locale-aware formats ("42", "$42.50", "1,042.50"; later "1.042,50").

## Capabilities and Constraints

- Static site: Vite + plain TypeScript, no runtime dependencies, deployed to GitHub Pages under `/how-much-is-the-cart/` by `.github/workflows/deploy.yml`. There is no backend, no accounts and no tracking, and future work must keep it that way.
- Price data lives in `public/data/<country>.json` (country, currency, locale, asOf, source, items). `public/data/countries.json` is the registry. Items carry `unit`, `price`, `emoji`, `category`, `maxQty` and optional `art` (hand-drawn SVG) or `photo` (takes priority).
- Seeds must stay deterministic: the same seed always produces the same cart and pile.
- A round must stay fast: well under a minute, with no sign-up and no tutorial.
- v1 is US only (USD, en-US).
- Decided direction, details open:
  - **More countries** (e.g. EU price lists), likely with a country picker and/or cross-country comparison.
  - **Real product photos** replacing emoji and hand-drawn art.
  - **Daily cart**: one shared cart per day that everyone plays.

## Brand Commitments

- Name: "How much is the cart?" (sentence case in the UI).
- The receipt's store name is "The Cart Market".
- Voice in the shipped copy: short, plain, friendly sentences ("Watch what lands in the cart, then guess the total.", "Right on the money.").

## Evidence on Hand

- `public/data/us.json`: about 75 US items. Eggs, milk, white bread and ground beef come from BLS Average Price Data (October 2026). The rest are typical US big-box shelf prices, as of 2026-11.
- Hand-drawn SVG art: `public/art/cart.svg`, plus `public/art/items/` (apple, bananas, bread, eggs, milk). All other items fall back to emoji.
- There are no product photos, player counts, testimonials or press yet. Do not fabricate any, and do not invent prices or sources.

## Product Principles

1. **Prices are real or absent.** Every price traces to a stated source and month. No made-up numbers, not even for decoration or placeholders.
2. **A cart is a shareable fact.** The seed is the cart's identity. Never break determinism, and keep links working across versions where possible.
3. **Small and static on purpose.** No backend, dependencies, accounts or tracking. Features that need them get redesigned or dropped.
4. **One round, under a minute.** Anything that slows the drop → guess → receipt loop has to earn its place.
5. **The receipt teaches.** The reveal should leave the player better calibrated (which items cost what, how far off they were), not just show a score.

## Accessibility & Inclusion

No standard was set beyond what the shipped code already does, which future work should keep: reduced-motion support (the drop and receipt animations are skipped), `aria-live` status, tally and receipt, a labelled guess input with an inline error, and visible keyboard focus.
