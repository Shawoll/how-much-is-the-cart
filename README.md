# How much is the cart?

**▶ Play it: [shawoll.github.io/how-much-is-the-cart](https://shawoll.github.io/how-much-is-the-cart/)**

[![Deploy to GitHub Pages](https://github.com/Shawoll/how-much-is-the-cart/actions/workflows/deploy.yml/badge.svg)](https://github.com/Shawoll/how-much-is-the-cart/actions/workflows/deploy.yml)

A small browser game. A shopping cart fills up with groceries, you guess the total, and the receipt tells you how close you were.

- Every cart comes from a seed in the URL (`#seed=abc123`), so you can send someone the exact cart you just played.
- Score: 100 for an exact guess, falling to 0 at 50% off.
- Your best and average scores are kept in this browser only.

v1 has US prices only. Later versions will add other countries' carts and real product photos.

## Prices

`public/data/us.json` holds about 75 everyday items. Eggs, milk, white bread and ground beef use BLS Average Price Data (October 2026). The rest are typical US big-box shelf prices (November 2026). The file's `sources` list, with each source's month, is printed in the page footer.

To add a country, add `public/data/xx.json` with the same shape and a line in `public/data/countries.json`. Its `sources` list says where the prices come from and for which month (the footer prints it). `npm test` checks every country's list, including that every item has its drawing.

Each item can have `art` (a hand-drawn SVG in `public/art/items/`) or `photo` (a product photo). All 75 US items are drawn, each as it's sold (the bag, sack or pack the price is for). An item added without either falls back to its emoji, outlined in ink to match the drawings.

## Develop

```sh
npm install
npm run dev      # http://localhost:5173/how-much-is-the-cart/
npm test         # RNG, cart generation, guess parsing, scoring
npm run build    # static site in dist/
npm run preview  # serve dist/ under the Pages base path
```

Built with Vite and plain TypeScript, with no runtime dependencies.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`: install, test, build, then publish `dist/` to GitHub Pages at https://shawoll.github.io/how-much-is-the-cart/. The repo's Pages source must be set to **GitHub Actions** (Settings → Pages → Build and deployment → Source). The Vite `base` in `vite.config.ts` matches the repo name; change both together if the repo is renamed.
