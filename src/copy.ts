/**
 * Every word the page says, in one place, so a translation is a new table
 * rather than a hunt through the code.
 *
 * Two locales are in play. Money is written the way the cart's country writes
 * it (`country.locale`: "5,59 €", "1 042,50 Kč"), because that's how the player
 * reads prices and types a guess. Everything said in words (sentences, percents,
 * dates, the currency's name) is in the UI language below.
 */
export const UI_LOCALE = 'en';

const plurals = new Intl.PluralRules(UI_LOCALE);
const plural = (n: number, one: string, other: string) => (plurals.select(n) === 'one' ? one : other);

/** "1 item", "12 items". */
const items = (n: number) => `${n} ${plural(n, 'item', 'items')}`;

const lists = new Intl.ListFormat(UI_LOCALE, { type: 'conjunction' });

export const copy = {
  /** Static page text, keyed by the `data-copy` attribute in index.html. */
  page: {
    title: 'How much is the cart?',
    heading: 'How much is the cart?',
    lede: 'Watch what lands in the cart, then guess the total.',
    shopIn: 'Shopping in',
    today: 'Today’s cart',
    share: 'Share result',
    listTitle: 'In the cart',
    guessLabel: 'Your guess for the whole cart',
    check: 'Check',
    hint: 'Score: 100 if exact, 0 at 50% off.',
    skip: 'Skip this cart',
    next: 'Next cart',
    copyLink: 'Copy link to this cart',
    cartLabel: 'Cart',
  },

  /** Beside the guess, read out but not shown: the currency's name in words. */
  currencyName: (name: string) => `, in ${name}`,

  tally: {
    none: 'No carts guessed yet.',
    summary: (best: number, average: number, count: number) =>
      `Best ${best}. Average ${average} over ${count === 1 ? 'one cart' : `${count} carts`}, in this browser.`,
    streak: (days: number) => `Daily streak: ${days}\u00a0${plural(days, 'day', 'days')}.`,
    /** Which way the player's latest guesses tend to miss. */
    lean: (percent: string, high: boolean) => `You tend to guess ${percent} ${high ? 'high' : 'low'}.`,
    noLean: 'Your guesses don’t lean high or low.',
  },
  /** The trend line under the tally. */
  trend: {
    label: (count: number) => `Last ${count} scores`,
    /** The line's name, read out and shown on hover. */
    values: (scores: number[]) => `Oldest first: ${lists.format(scores.map(String))}.`,
  },

  /** The masthead's way to the daily cart, and what it says once it's played. */
  today: {
    label: 'Today’s cart',
    done: (score: number) => `Today’s cart: ${score}`,
  },

  status: {
    filling: 'Filling the cart…',
    loadFailed: 'The price list didn’t load. Reload the page to try again.',
    ready: (count: number) => `${items(count)} in the cart. What’s the total?`,
    replay: (count: number) => `${items(count)} in the cart. You’ve played it before, so this guess won’t count.`,
    /** Said before the count on a daily cart: today's, or another day's from a link. */
    today: (date: string) => `Today’s cart, ${date}.`,
    otherDay: (date: string) => `The daily cart for ${date}.`,
  },

  /** What to say when a guess doesn't read as an amount: name the slip, then show the shape. */
  problem: {
    negative: (example: string) => `A cart can’t cost less than nothing. Type an amount, like ${example}.`,
    letters: (example: string) => `Just the digits, like ${example}.`,
    separators: (example: string) => `Check the commas and dots: an amount reads like ${example}.`,
    empty: (example: string) => `Type an amount, like ${example}.`,
  },

  /** A guess no cart of this size could cost. */
  outOfRange: (guess: string, count: number, bound: string, tooHigh: boolean) =>
    `${guess} for ${items(count)}? ${tooHigh ? `Even the dearest cart this size is ${bound}.` : `Even the cheapest cart this size is ${bound}.`} Check again to keep it.`,

  linkCopied: 'Link copied',
  linkCopiedAnnounce: 'Link copied.',

  /** The footer's credit: "Prices: BLS Average Price Data, October 2026, for eggs…; typical US shelf prices, November 2026, for the rest." */
  sources: {
    lead: 'Prices: ',
    detail: (month: string, covers?: string) => (covers ? `, ${month}, for ${covers}` : `, ${month}`),
    license: (license: string) => ` (${license})`,
    between: '; ',
    end: '.',
  },

  receipt: {
    label: 'Receipt',
    store: 'The Cart Market',
    cart: (seed: string) => `Cart ${seed}`,
    daily: (date: string) => `Daily cart ${date}`,
    reprint: '** Reprint **',
    reprintNote: 'Played before, not counted',
    count: items,
    total: 'Total',
    guess: 'Your guess',
    rule: 'Score: 100 if exact, 0 at 50% off.',
    thanks: 'Thank you for shopping',
  },

  tiers: {
    Bullseye: 'Bullseye',
    Close: 'Close',
    Ballpark: 'Ballpark',
    'Way off': 'Way off',
  },

  /** How far off, in money first (that's what you'd feel at the till), then as a share. */
  verdict: {
    exact: 'Right on the money.',
    tiny: (gap: string, under: boolean) => `Just ${gap} ${under ? 'under' : 'over'}.`,
    off: (gap: string, under: boolean, percent: string) => `${gap} ${under ? 'under' : 'over'}, ${percent} off.`,
  },

  /** The pen's margin note: which line the money went on. */
  lesson: (name: string, amount: string, share: string) => `${name} took the biggest bite: ${amount}, ${share} of the cart.`,

  /** One sentence for screen readers once the receipt is graded. */
  summary: (total: string, guess: string, score: number, tier: string, verdict: string, lesson: string) =>
    `Total ${total}. You guessed ${guess}. ${score} out of 100, ${tier}. ${verdict} ${lesson}`.trim(),

  /** What the round did to the tally, in pencil under the receipt. */
  outcome: {
    notCounted: 'Played before, so this one doesn’t count.',
    first: (score: number) => `Your first cart: ${score}. Every first guess at a cart counts.`,
    newBest: (score: number) => `New best: ${score}. `,
    holds: (now: number) => `Average holds at ${now}`,
    moved: (was: number, now: number) => `Average ${now > was ? 'up' : 'down'} from ${was} to ${now}`,
    over: (average: string, count: number) => `${average} over ${count} carts.`,
    /** Added when today's daily cart counted. */
    daily: (days: number) => (days > 1 ? ` Today’s cart is in: ${days} days in a row.` : ' Today’s cart is in.'),
  },

  /** The result as a line to send a friend: never the total, so they still have a cart to guess. */
  share: {
    title: 'How much is the cart?',
    daily: (date: string, country: string) => `Daily cart, ${date}, ${country}.`,
    cart: (seed: string, country: string) => `Cart ${seed}, ${country}.`,
    score: (score: number, tier: string) => `${score}/100, ${tier}.`,
    exact: 'Right on the money.',
    off: (percent: string, high: boolean) => `Guessed ${percent} ${high ? 'high' : 'low'}.`,
    copied: 'Result copied',
    copiedAnnounce: 'Result copied.',
  },
};

export type PageKey = keyof typeof copy.page;

/** Fill the page's static text from the table (index.html keeps the English as its no-JS fallback). */
export function applyPageCopy(root: ParentNode = document): void {
  document.title = copy.page.title;
  for (const node of root.querySelectorAll<HTMLElement>('[data-copy]')) {
    const key = node.dataset.copy as PageKey;
    if (key in copy.page) node.textContent = copy.page[key];
  }
}
