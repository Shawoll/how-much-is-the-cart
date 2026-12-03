import './style.css';
import type { Cart, CountryData, CountryEntry } from './types';
import { randomSeed, rngFromSeed } from './rng';
import { generateCart, itemCount, possibleRange, unitCount } from './cart';
import { parseGuess, scoreGuess } from './score';
import { money as makeMoney, type Money } from './format';
import { dropItems, landingDelay, reducedMotion } from './drop';
import { buildReceipt, summary } from './receipt';
import { renderList } from './list';
import { outcomeLine, type Stats } from './stats';

const BASE = import.meta.env.BASE_URL;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const pile = $<HTMLDivElement>('pile');
const stickers = $<HTMLDivElement>('stickers');
const list = $<HTMLUListElement>('list');
const announce = $<HTMLParagraphElement>('announce');
const form = $<HTMLFormElement>('guess-form');
const input = $<HTMLInputElement>('guess');
const symbol = $<HTMLSpanElement>('symbol');
const check = $<HTMLButtonElement>('check');
const error = $<HTMLParagraphElement>('error');
const status = $<HTMLParagraphElement>('status');
const slot = $<HTMLDivElement>('receipt-slot');
const next = $<HTMLButtonElement>('next');
const tally = $<HTMLParagraphElement>('tally');
const cartLabel = $<HTMLSpanElement>('cart-id');
const copy = $<HTMLButtonElement>('copy-link');
const skip = $<HTMLButtonElement>('skip');
const outcome = $<HTMLParagraphElement>('outcome');
const currencyName = $<HTMLSpanElement>('currency-name');
const source = $<HTMLParagraphElement>('source');

let country: CountryData;
let money: Money;
let seed = '';
let cart: Cart | null = null;
let phase: 'dropping' | 'guessing' | 'revealed' = 'dropping';
let round = 0;
/** The out-of-range guess the player was warned about; checking it again keeps it. */
let warnedFor = '';

const statsKey = () => `how-much-is-the-cart:stats:${country.country}`;
const playedKey = () => `how-much-is-the-cart:played:${country.country}`;
/** How many played carts to remember. Older ones may count again, which is harmless. */
const PLAYED_LIMIT = 500;

function loadStats(): Stats {
  try {
    const s = JSON.parse(localStorage.getItem(statsKey()) ?? 'null') as Partial<Stats> | null;
    const ok = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0;
    if (s && ok(s.best) && ok(s.sum) && ok(s.count)) return { best: s.best, sum: s.sum, count: s.count };
  } catch {
    /* storage blocked or corrupt: start fresh */
  }
  return { best: 0, sum: 0, count: 0 };
}

function loadPlayed(): string[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(playedKey()) ?? '[]');
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

/** Record this cart as played; true if it was played before (a replay, which doesn't count). */
function markPlayed(cartSeed: string): boolean {
  const played = loadPlayed();
  if (played.includes(cartSeed)) return true;
  try {
    localStorage.setItem(playedKey(), JSON.stringify([...played, cartSeed].slice(-PLAYED_LIMIT)));
  } catch {
    /* storage blocked: every cart counts */
  }
  return false;
}

function saveStats(s: Stats) {
  try {
    localStorage.setItem(statsKey(), JSON.stringify(s));
  } catch {
    /* storage blocked: stats just won't persist */
  }
}

function renderTally() {
  const s = loadStats();
  tally.textContent =
    s.count === 0
      ? 'No carts guessed yet.'
      : `Best ${s.best}. Average ${Math.round(s.sum / s.count)} over ${s.count === 1 ? 'one cart' : `${s.count} carts`}.`;
}

const scrollBehavior = (): ScrollBehavior => (reducedMotion() ? 'auto' : 'smooth');

/**
 * Scroll down just enough that `node` (plus `reserve` px below it) is fully on
 * screen. Measures the visual viewport, so an open phone keyboard counts.
 */
function bringIntoView(node: HTMLElement, reserve = 0) {
  const visible = window.visualViewport?.height ?? window.innerHeight;
  const bottom = window.scrollY + node.getBoundingClientRect().bottom + reserve - visible;
  if (bottom > window.scrollY + 1) window.scrollTo({ top: bottom, behavior: scrollBehavior() });
}

function setError(message: string) {
  error.textContent = message;
  if (message) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

function seedFromHash(): string | null {
  const m = /seed=([A-Za-z0-9_-]{1,32})/.exec(location.hash);
  return m ? m[1] : null;
}

function shareUrl(): string {
  return `${location.origin}${location.pathname}#seed=${seed}`;
}

/**
 * Start a cart. `push` adds it to the history so Back returns to the cart
 * before; the first cart of a visit replaces the entry instead.
 */
async function startRound(newSeed: string, push = false) {
  const thisRound = ++round;
  seed = newSeed;
  if (seedFromHash() !== seed) history[push ? 'pushState' : 'replaceState'](null, '', `#seed=${seed}`);
  cartLabel.textContent = seed;
  copy.textContent = 'Copy link to this cart';

  cart = generateCart(country.items, rngFromSeed(seed));
  phase = 'dropping';
  document.body.dataset.phase = phase;
  status.textContent = 'Filling the cart…';
  // Next cart and Skip hide themselves; park focus on the status line so it isn't lost.
  if (document.activeElement === next || document.activeElement === skip) status.focus({ preventScroll: true });
  slot.replaceChildren();
  outcome.textContent = '';
  next.hidden = true;
  announce.textContent = '';
  input.value = '';
  input.disabled = true;
  check.disabled = true;
  setError('');
  renderList(list, cart.lines, reducedMotion() ? undefined : landingDelay);

  await dropItems(pile, stickers, cart.lines, rngFromSeed(`${seed}:pile`), BASE);
  if (thisRound !== round) return;

  phase = 'guessing';
  document.body.dataset.phase = phase;
  const count = itemCount(cart.lines);
  status.textContent = `${count} ${count === 1 ? 'item' : 'items'} in the cart. What's the total?`;
  input.disabled = false;
  check.disabled = false;
  input.focus({ preventScroll: true });
  // On small screens the list and tag sit below the cart: bring the tag up.
  bringIntoView(form, 16);
}

async function reveal(guess: number) {
  if (!cart) return;
  phase = 'revealed';
  document.body.dataset.phase = phase;
  input.disabled = true;
  check.disabled = true;
  input.value = money.format(guess).replace(money.symbol, '').trim();
  status.textContent = '';

  const result = scoreGuess(guess, cart.total);
  // Only the first guess at a cart counts: replaying a link you've seen is a free 100.
  const replay = markPlayed(seed);
  const before = loadStats();
  let after: Stats | null = null;
  if (!replay) {
    after = { best: Math.max(before.best, result.score), sum: before.sum + result.score, count: before.count + 1 };
    saveStats(after);
    renderTally();
  }

  const thisRound = round;
  const receipt = buildReceipt({ cart, guess, result, money, locale: country.locale, seed, replay });
  slot.replaceChildren(receipt.node);
  // Keep the total and the grade in view while they play, with room for Next cart below.
  bringIntoView(receipt.node, next.offsetHeight || 96);
  await receipt.play();
  if (thisRound !== round) return;
  outcome.textContent = outcomeLine(before, after, result.score);
  announce.textContent = `${summary({ cart, guess, result, money, locale: country.locale })} ${outcome.textContent}`;
  next.hidden = false;
  next.focus({ preventScroll: true });
  bringIntoView(next, 16);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (phase !== 'guessing') return;
  const guess = parseGuess(input.value, country.locale);
  if (guess === null) {
    setError(`Type an amount, like ${money.format(42.5)}.`);
    input.focus();
    bringIntoView(error, 16);
    return;
  }
  // A typo like an extra zero would sink the average for good, so question any
  // guess no cart this size could cost. Checking the same amount again keeps it.
  const lines = cart?.lines ?? [];
  const range = possibleRange(country.items, unitCount(lines));
  const count = itemCount(lines);
  const outside = guess > range.max || guess < range.min;
  if (outside && warnedFor !== input.value) {
    warnedFor = input.value;
    const limit =
      guess > range.max ? `over ${money.format(range.dearest)}` : `under ${money.format(range.cheapest)}`;
    setError(
      `${money.format(guess)} for ${count} ${count === 1 ? 'item' : 'items'}? Nothing here is ${limit}. Check again to keep it.`,
    );
    input.focus();
    bringIntoView(error, 16);
    return;
  }
  setError('');
  void reveal(guess);
});

input.addEventListener('input', () => {
  warnedFor = '';
  if (error.textContent) setError('');
});

next.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
  void startRound(randomSeed(), true);
});

// A cart you'd rather not guess: nothing is recorded, since only a reveal counts.
skip.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
  void startRound(randomSeed(), true);
});

copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(shareUrl());
    copy.textContent = 'Link copied';
    const copiedFor = seed;
    setTimeout(() => {
      if (seed === copiedFor) copy.textContent = 'Copy link to this cart';
    }, 2500);
  } catch {
    copy.textContent = shareUrl();
  }
});

window.addEventListener('hashchange', () => {
  const s = seedFromHash();
  if (s && s !== seed) void startRound(s);
});

async function boot() {
  try {
    const registry = (await (await fetch(`${BASE}data/countries.json`)).json()) as CountryEntry[];
    const entry = registry.find((c) => c.code === 'us') ?? registry[0];
    country = (await (await fetch(`${BASE}data/${entry.file}`)).json()) as CountryData;
  } catch {
    status.textContent = 'The price list didn’t load. Reload the page to try again.';
    return;
  }
  money = makeMoney(country.locale, country.currency);
  symbol.textContent = money.symbol;
  // The symbol is drawn, not read: tell screen readers the currency in words.
  const name = new Intl.NumberFormat(country.locale, { style: 'currency', currency: country.currency, currencyDisplay: 'name' })
    .formatToParts(2)
    .find((p) => p.type === 'currency')?.value;
  currencyName.textContent = name ? `, in ${name}` : '';
  document.body.classList.toggle('symbol-after', !money.symbolFirst);
  const asOf = new Date(`${country.asOf}-01T00:00:00`).toLocaleDateString(country.locale, {
    month: 'long',
    year: 'numeric',
  });
  source.textContent = `Prices as of ${asOf}. ${country.source}.`;
  renderTally();
  void startRound(seedFromHash() ?? randomSeed());
}

void boot();
