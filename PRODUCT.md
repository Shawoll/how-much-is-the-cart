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

- One round: items drop into the cart (a handwritten list names them) → the player types a guess in the local currency → a receipt prints with the total count-up, a score out of 100, a tier (Bullseye / Close / Ballpark / Way off), the gap in money and percent ("$5.59 under, 12% off."), and a note on where the money went (the dearest line, underlined) → a pencil line says what the round did to the stats → Next cart. "Skip this cart" is available until the reveal and records nothing. Next and Skip add a history entry, so Back returns to the previous cart.
- Score is 100 for an exact guess, falling linearly to 0 at 50% off. The receipt's fine print says so.
- Best and average scores are kept per country in this browser only (localStorage). Only the first guess at a cart counts: a replayed seed is graded but marked "Reprint" and not counted.
- "Copy link to this cart" shares the seeded URL.
- Played on desktop and mobile browsers. The guess input accepts "42", "$42.50", "1,042.50", "42,50", "1.042,50" and "1 042,50"; only a lone separator before exactly three digits ("1,042") is settled by the locale. Exponents, negatives and malformed groups are rejected.
- A guess no cart of that size could cost (above every unit at the dearest price, or below every unit at the cheapest) gets a warning first; checking the same amount again keeps it. The bound comes from the price list alone, so it never hints at the real total.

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
- Hand-drawn SVG art: `public/art/cart.svg`, plus 31 items in `public/art/items/`: apple, bananas, beer, bread, canned beans, cereal, chips, coffee, cream cheese, deli turkey, eggs, flour, granola bars, ground beef, laundry detergent, maple syrup, milk, oat milk, olive oil, orange juice, paper towels, pasta sauce, salmon, soda, sparkling water, steak, sugar, tea, toothpaste, trash bags, water. The other 44 items fall back to emoji, which the receipt prints in thermal grey. Drawn first: items whose emoji showed the wrong product or pack.
- There are no product photos, player counts, testimonials or press yet. Do not fabricate any, and do not invent prices or sources.

## Product Principles

1. **Prices are real or absent.** Every price traces to a stated source and month. No made-up numbers, not even for decoration or placeholders.
2. **A cart is a shareable fact.** The seed is the cart's identity. Never break determinism, and keep links working across versions where possible.
3. **Small and static on purpose.** No backend, dependencies, accounts or tracking. Features that need them get redesigned or dropped.
4. **One round, under a minute.** Anything that slows the drop → guess → receipt loop has to earn its place.
5. **The receipt teaches.** The reveal should leave the player better calibrated (which items cost what, how far off they were), not just show a score.

## Accessibility & Inclusion

No formal standard was set. The shipped baseline, which future work should keep:

- Text contrast of at least 4.5:1, including placeholder, faded ink and the red pen on the yellow tag.
- Reduced-motion support: the drop, list write-in and receipt animations are skipped; only the grade fades in (opacity).
- The cart picture is hidden from assistive tech; the "In the cart" list carries the contents.
- A polite live status line, and one summary sentence announced once the receipt is graded (not the receipt itself or its count-up).
- A labelled guess input (its label names the currency in words, since the symbol is visual), linked to its inline error and marked invalid when there is one. Errors are scrolled into view, allowing for an open phone keyboard.
- Managed focus: status line while the cart fills, then the guess input, then Next cart after the reveal. Visible keyboard focus throughout.
