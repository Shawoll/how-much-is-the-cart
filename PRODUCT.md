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

- One round: items drop into the cart (a handwritten list names them) → the player types a guess in the local currency → a receipt prints with the total count-up, a score out of 100, a tier (Bullseye / Close / Ballpark / Way off), the gap in money and percent ("$5.59 under, 12% off."), and a note on where the money went (the dearest line, underlined) → a pencil line says what the round did to the stats → Next cart, with "Copy link to this cart" and "Share result" beside it. "Skip this cart" is available until the reveal and records nothing. Next and Skip add a history entry, so Back returns to the previous cart.
- Score is 100 for an exact guess, falling linearly to 0 at 50% off. Tiers: Bullseye 95+, Close 80+, Ballpark 50+, Way off below. The receipt's fine print prints both, and until a first cart has counted the tag shows the scoring rule before the guess.
- Best and average scores are kept per country in this browser only (localStorage), along with the last 200 counted guesses (seed, score, and how far off, signed). The tally says "in this browser" and stays in step across open tabs. After five counted carts it says which way the player tends to miss ("You tend to guess 8% low": the median miss of the latest 20, so one wild guess can't tip it; under 3% either way it says there's no lean) and draws the latest scores as a trend line. Only the first guess at a cart counts: a replayed seed says so in the status line before the guess, then is graded, marked "Reprint" and not counted.
- "Copy link to this cart" shares the seeded URL. "Share result" sends a line with the cart, its country's flag emoji, the score, tier and which way the guess missed ("Guessed 5% high"), never the total, through the system share sheet or the clipboard.
- **Daily cart:** "Today's cart" opens one cart per country per day that everyone gets, on the player's own calendar day. Its seed is the date (`d-2026-12-04`), so it's an ordinary link. Playing today's daily cart on its day, first guess only, keeps a daily streak per country (days in a row, alive until the day is over), shown in the tally and in the outcome line.
- Played on desktop and mobile browsers. The guess input accepts "42", "$42.50", "1,042.50", "42,50", "1.042,50" and "1 042,50"; only a lone separator before exactly three digits ("1,042") is settled by the locale. Exponents, negatives and malformed groups are rejected, each with its own message (a minus sign, letters inside the number, or commas and dots that don't make an amount).
- A guess no cart of that size could cost gets a warning first ("Even the cheapest cart this size is $19.42."); checking the same amount again keeps it. A cart never holds the same item twice, so the floor is the N cheapest items in the price list, one each, plus any extra units at the cheapest price, and the ceiling is the same from the dear end. It uses only the price list and what the player can see (how many items and units), so it never hints at the real total.

## Capabilities and Constraints

- Static site: Vite + plain TypeScript, no runtime dependencies, deployed to GitHub Pages under `/how-much-is-the-cart/` by `.github/workflows/deploy.yml`. There is no backend, no accounts and no tracking, and future work must keep it that way. The page makes no third-party requests: its fonts are served from the site itself.
- Once loaded, the game plays offline, every country included, and installs as an app (a web app manifest and a hand-written service worker, production builds only).
- Prices with a `ref` are refreshed monthly by `.github/workflows/prices.yml`, which opens a pull request with the change table; a person merges it. Nothing reaches the live site without that review.
- Price data lives in `public/data/<country>.json` (country, currency, locale, sources, items). `public/data/countries.json` is the registry; each entry names the country's flag drawing (`public/art/flags/`). Each source has a label, the month its prices are for (`asOf`), and optionally a URL, a licence, which items it covers, and a note. Items carry `unit`, `price`, `emoji`, `category`, `maxQty` and optional `art` (hand-drawn SVG) or `photo` (takes priority). Weighed goods ("per kg") carry `weights`, the amounts a shopper asks for at the counter (one is picked per cart). An item can carry `ref` (source id, series code, and a `factor` that turns a per-kg or per-litre price into the pack price) so its price can be refreshed from that source, and `localName`, the source's own name for it.
- Money is written the way the cart's country writes it ("5,59 €"); everything said in words (sentences, percents, dates) is in the UI language, English, from one strings table (`src/copy.ts`).
- A cart's link is `#c=<country>&seed=<seed>`; a link with no country is a US cart, as every v1 link was.
- Seeds must stay deterministic: the same seed always produces the same cart and pile.
- A round must stay fast: well under a minute, with no sign-up and no tutorial.
- Three countries: the United States (USD), Slovakia (EUR) and Czechia (CZK), picked under the title ("Shopping in"). The UI is in English; money and quantities are written the country's way.
- Decided direction, details open:
  - **More countries**, each from an official average-price table where one exists. Cross-country comparison of the same cart is still open (it would need a sourced exchange rate).
  - **Real product photos** replacing emoji and hand-drawn art.

## Brand Commitments

- Name: "How much is the cart?" (sentence case in the UI).
- The receipt's store name is "The Cart Market".
- Voice in the shipped copy: short, plain, friendly sentences ("Watch what lands in the cart, then guess the total.", "Right on the money.").

## Evidence on Hand

- `public/data/us.json`: 75 US items. Eggs, milk, white bread and ground beef come from BLS Average Price Data (October 2026). The rest are typical US big-box shelf prices, as of 2026-11.
- `public/data/sk.json`: 61 Slovak items, all from the Statistical Office of the Slovak Republic's average consumer prices of selected products (STATdata `sp1828ms`, October 2026, CC BY 4.0). No household goods: the table has only two, too few for a category.
- `public/data/cz.json`: 54 Czech items, all from the Czech Statistical Office's average consumer prices from scanner data (DataStat `CEN0101NT01`, October 2026). The table has no household goods. (ČSÚ ended its monthly field survey of food prices at the end of 2025; the scanner-data table replaced it.)
- `npm run prices` refreshes every item with a `ref` from its source; the US shelf prices are kept by hand.
- Hand-drawn SVG art: `public/art/cart.svg`, plus 117 item drawings in `public/art/items/`, each drawn as it is sold (the 5 lb bag, the mesh sack, the 1 l carton, the bryndza tub, the deli paper of sliced Edam), since the price is for the pack. Items added later without art fall back to emoji, inked in the cart with a navy outline; the receipt prints no pictures.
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
- A labelled guess input (its label names the currency in words, since the symbol is visual), linked to its scoring hint and inline error and marked invalid when there is one. Errors are scrolled into view, allowing for an open phone keyboard.
- "Link copied" is announced through a status region, not only by the button's label changing.
- Managed focus: status line while the cart fills, then the guess input, then Next cart after the reveal. Visible keyboard focus throughout.
