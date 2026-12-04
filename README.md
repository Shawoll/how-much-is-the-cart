# How much is the cart?

**▶ Play it: [shawoll.github.io/how-much-is-the-cart](https://shawoll.github.io/how-much-is-the-cart/)**

[![Deploy to GitHub Pages](https://github.com/Shawoll/how-much-is-the-cart/actions/workflows/deploy.yml/badge.svg)](https://github.com/Shawoll/how-much-is-the-cart/actions/workflows/deploy.yml)

A small browser game. A shopping cart fills up with groceries, you guess the total, and the receipt tells you how close you were.

- Shop in the United States, Slovakia or Czechia, in dollars, euros or korunas.
- Every cart comes from a seed in the URL (`#c=sk&seed=abc123`; a link with no country is a US cart), so you can send someone the exact cart you just played.
- **Today's cart**: one cart per country per day that everyone gets, with a daily streak. Its link is the date (`#c=sk&seed=d-2026-12-04`).
- Score: 100 for an exact guess, falling to 0 at 50% off. **Share result** sends your score without giving the total away.
- Your best and average scores and your streak are kept per country, in this browser only. After five carts the tally tells you whether you tend to guess high or low, with a line of your latest scores.
- Once it has loaded, it plays offline, and it installs like an app ("Add to Home Screen", or the install button in the address bar).

## Prices

Every price comes from a named source and month, printed in the page footer.

| Country | File | Items | Source |
|---|---|---|---|
| United States | `public/data/us.json` | 75 | Eggs, milk, white bread and ground beef: [BLS Average Price Data](https://www.bls.gov/cpi/factsheets/average-prices.htm). The rest: typical US big-box shelf prices (November 2026). |
| Slovakia | `public/data/sk.json` | 61 | [Average consumer prices of selected products](https://statdata.statistics.sk/public/ui/dc/domov/data-view/view/sp1828ms?lang=en) (STATdata `sp1828ms`), Statistical Office of the Slovak Republic, CC BY 4.0. |
| Czechia | `public/data/cz.json` | 54 | [Average consumer prices from scanner data](https://data.csu.gov.cz/datastat/data/VYBER/CEN0101NT01) (DataStat `CEN0101NT01`), Czech Statistical Office. |

Official averages are often per kilo or litre. An item's `ref` names its series and a `factor` that turns that into the pack shown (butter at 136.36 Kč/kg × 0.25 is a 250 g pack); the footer says so. Deli goods keep their price per kilo and a cart takes one of the item's `weights` (`0,25 kg @ 7,54 €/kg` on the receipt).

### Refreshing prices

```sh
npm run prices -- --dry-run   # fetch every source, print what would change
npm run prices                # write the new prices into public/data/
npm run prices -- sk          # one country only
```

`scripts/refresh-prices.ts` reads BLS, ŠÚ SR STATdata and ČSÚ DataStat (no API keys), moves each source to the newest month all of its series have published, and prints a table of changes. It only ever changes prices of items with a `ref`, never which items a list has, so every shared cart stays the same cart. If a source can't be read, or a series is missing, it writes nothing. Shelf prices without a `ref` are updated by hand.

On the 25th of every month `.github/workflows/prices.yml` does this on GitHub: it runs the refresh and the tests and, if a price changed, opens (or updates) a `prices/YYYY-MM` pull request with the change table. Merging it deploys the new prices. It can also be run by hand from the Actions tab. For it to open pull requests, turn on **Allow GitHub Actions to create and approve pull requests** once (Settings → Actions → General → Workflow permissions). A failed run (a source down, a series gone) opens nothing, and GitHub emails the repo owner. GitHub pauses scheduled workflows in a public repo after 60 days without activity; re-enable it from the Actions tab.

### Adding a country

Add `public/data/xx.json` with the same shape and a line in `public/data/countries.json`. Its `sources` list says where the prices come from and for which month. `npm test` checks every country's list: well-formed items, at least 30 of them, at least 3 in every category used (a cart picks a category first, so a smaller one would turn up in most carts), and a drawing for every item.

Each item can have `art` (a hand-drawn SVG in `public/art/items/`) or `photo` (a product photo). Every item is drawn, as it's sold (the bag, sack, jar or carton the price is for); Slovakia and Czechia share most of their drawings with each other and with the US list. An item added without either falls back to its emoji, outlined in ink to match the drawings.

## Develop

```sh
npm install
npm run dev      # http://localhost:5173/how-much-is-the-cart/
npm test         # RNG, carts, guess parsing, scoring, price lists, price parsing
npm run build    # static site in dist/
npm run preview  # serve dist/ under the Pages base path
```

Built with Vite and plain TypeScript, with no runtime dependencies. The fonts (Kalam and Courier Prime, SIL Open Font License) are served from `public/fonts/`, so the page asks nothing of any other site.

### Offline and install

`public/sw.js` is a hand-written service worker, registered only in production builds. The last step of `npm run build` (`scripts/precache.ts`) writes the list of every file in `dist/` into it, with a version taken from their contents, so the first visit keeps the whole game, every country included, and a deploy replaces it. The page and the price lists come from the network first (the stored copy after 3 s or offline); everything else from the stored copy. To try it, `npm run build && npm run preview`, load the page, stop the server and reload.

`public/manifest.webmanifest` names the icons in `public/icons/`. The PNGs are rendered from `icon.svg` and `icon-maskable.svg` (the same drawing, kept inside the middle 80% for launchers that crop to a circle) by `sh scripts/icons.sh`, which uses headless Chrome.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`: install, test, build, then publish `dist/` to GitHub Pages at https://shawoll.github.io/how-much-is-the-cart/. The repo's Pages source must be set to **GitHub Actions** (Settings → Pages → Build and deployment → Source). The Vite `base` in `vite.config.ts` matches the repo name; change both together if the repo is renamed.
