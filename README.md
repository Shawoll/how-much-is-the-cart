# How much is the cart?

A small browser game. A shopping cart fills up with groceries, you guess the total, and the receipt tells you how close you were.

- Every cart comes from a seed in the URL (`#seed=abc123`), so you can send someone the exact cart you just played.
- Score: 100 for an exact guess, falling to 0 at 50% off.
- Your best and average scores are kept in this browser only.

v1 has US prices only. Later versions will add other countries' carts and real product photos.

## Prices

`public/data/us.json` holds about 75 everyday items. Eggs, milk, white bread and ground beef use BLS Average Price Data (October 2026). The rest are typical US big-box shelf prices. The `asOf` and `source` fields show in the page footer.

To add a country, add `public/data/xx.json` with the same shape and a line in `public/data/countries.json`.

Each item can have `art` (a hand-drawn SVG) or `photo` (a product photo). Items without either are drawn with their emoji.

## Develop

```sh
npm install
npm run dev      # http://localhost:5173/how-much-is-the-cart/
npm test         # RNG, cart generation, guess parsing, scoring
npm run build    # static site in dist/
npm run preview  # serve dist/ under the Pages base path
```

Built with Vite and plain TypeScript, with no runtime dependencies. Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.
