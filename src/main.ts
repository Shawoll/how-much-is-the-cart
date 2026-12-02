import './style.css';
import type { Cart, CountryData, CountryEntry } from './types';
import { randomSeed, rngFromSeed } from './rng';
import { generateCart } from './cart';
import { parseGuess, scoreGuess } from './score';
import { money as makeMoney, type Money } from './format';
import { dropItems, landingDelay, reducedMotion } from './drop';
import { buildReceipt, summary } from './receipt';
import { renderList } from './list';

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
const source = $<HTMLParagraphElement>('source');

interface Stats {
  best: number;
  sum: number;
  count: number;
}

let country: CountryData;
let money: Money;
let seed = '';
let cart: Cart | null = null;
let phase: 'dropping' | 'guessing' | 'revealed' = 'dropping';
let round = 0;

const statsKey = () => `how-much-is-the-cart:stats:${country.country}`;

function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(statsKey());
    if (raw) return JSON.parse(raw) as Stats;
  } catch {
    /* storage blocked or corrupt: start fresh */
  }
  return { best: 0, sum: 0, count: 0 };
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

/** Scroll down just enough that `node` (plus `reserve` px below it) is fully on screen. */
function bringIntoView(node: HTMLElement, reserve = 0) {
  const bottom = window.scrollY + node.getBoundingClientRect().bottom + reserve - window.innerHeight;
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

async function startRound(newSeed: string) {
  const thisRound = ++round;
  seed = newSeed;
  if (seedFromHash() !== seed) history.replaceState(null, '', `#seed=${seed}`);
  cartLabel.textContent = seed;
  copy.textContent = 'Copy link to this cart';

  cart = generateCart(country.items, rngFromSeed(seed));
  phase = 'dropping';
  document.body.dataset.phase = phase;
  status.textContent = 'Filling the cart…';
  // Next cart hides itself below; park focus on the status line so it isn't lost.
  if (document.activeElement === next) status.focus({ preventScroll: true });
  slot.replaceChildren();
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
  const count = cart.lines.reduce((s, l) => s + l.qty, 0);
  status.textContent = `${count} items in the cart. What's the total?`;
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
  const s = loadStats();
  saveStats({ best: Math.max(s.best, result.score), sum: s.sum + result.score, count: s.count + 1 });
  renderTally();

  const thisRound = round;
  const receipt = buildReceipt({ cart, guess, result, money, locale: country.locale, seed });
  slot.replaceChildren(receipt.node);
  // Keep the total and the grade in view while they play, with room for Next cart below.
  bringIntoView(receipt.node, next.offsetHeight || 96);
  await receipt.play();
  if (thisRound !== round) return;
  announce.textContent = summary({ cart, guess, result, money, locale: country.locale });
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
    return;
  }
  setError('');
  void reveal(guess);
});

input.addEventListener('input', () => {
  if (error.textContent) setError('');
});

next.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
  void startRound(randomSeed());
});

copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(shareUrl());
    copy.textContent = 'Link copied';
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
