import './style.css';
import type { Cart, CountryData, CountryEntry } from './types';
import { randomSeed, rngFromSeed } from './rng';
import { generateCart, itemCount, possibleRange, shapeOf } from './cart';
import { readGuess, scoreGuess, type GuessProblem, type ScoreResult } from './score';
import { longDate, monthDay, money as makeMoney, percent, type Money } from './format';
import { dropItems, landingDelay, reducedMotion } from './drop';
import { buildReceipt, summary } from './receipt';
import { renderList } from './list';
import { outcomeLine, type Stats } from './stats';
import { appendHistory, lean, recentScores } from './history';
import { renderTrend } from './trend';
import { applyPageCopy, copy, UI_LOCALE } from './copy';
import {
  dailyKey,
  historyKey,
  loadCountryPref,
  loadDaily,
  loadHistory,
  loadPlayed,
  loadStats,
  markPlayed,
  saveCountryPref,
  saveDaily,
  saveHistory,
  saveStats,
  statsKey,
} from './storage';
import { dailyDate, dailySeed, localDate, recordDaily, streak } from './daily';
import { shareResult, shareText } from './share';
import { formatHash, parseHash } from './route';
import { loadCountry, loadRegistry, pickCountry } from './country';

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
const afterRow = $<HTMLDivElement>('after');
const copied = $<HTMLParagraphElement>('copied');
const tally = $<HTMLParagraphElement>('tally');
const trend = $<HTMLParagraphElement>('trend');
const cartLabel = $<HTMLSpanElement>('cart-id');
/** Copy link: in the footer, and beside Next cart once the receipt is out. */
const copyButtons = [...document.querySelectorAll<HTMLButtonElement>('.copy')];
const COPY_LABEL = copy.page.copyLink;
const skip = $<HTMLButtonElement>('skip');
const outcome = $<HTMLParagraphElement>('outcome');
const currencyName = $<HTMLSpanElement>('currency-name');
const source = $<HTMLParagraphElement>('source');
const hint = $<HTMLParagraphElement>('hint');
const pickerWrap = $<HTMLSpanElement>('picker');
const picker = $<HTMLSelectElement>('country');
const todayButton = $<HTMLButtonElement>('today');
const shareButton = $<HTMLButtonElement>('share');

let registry: CountryEntry[] = [];
let country: CountryData;
let money: Money;
let seed = '';
let cart: Cart | null = null;
let phase: 'dropping' | 'guessing' | 'revealed' = 'dropping';
let round = 0;
/** The out-of-range guess the player was warned about; checking it again keeps it. */
let warnedFor = '';
/** This cart's graded result, for Share result. */
let lastResult: ScoreResult | null = null;

function renderTally() {
  const s = loadStats(country.country);
  const days = streak(loadDaily(country.country), localDate());
  const history = loadHistory(country.country);
  const leaning = lean(history);
  const parts = [s.count === 0 ? copy.tally.none : copy.tally.summary(s.best, Math.round(s.sum / s.count), s.count)];
  if (days > 0) parts.push(copy.tally.streak(days));
  // Last, so it sits over the trend line it describes.
  if (leaning) parts.push(leaning.way === 'none' ? copy.tally.noLean : copy.tally.lean(percent(leaning.by), leaning.way === 'high'));
  tally.textContent = parts.join(' ');
  renderTrend(trend, recentScores(history));
  // Until a cart has counted, the tag says how scoring works before the first guess.
  hint.hidden = s.count > 0;
}

/** The masthead's way to today's cart: with its score once it's played, marked while you're on it. */
function renderToday() {
  if (!country) return;
  const today = localDate();
  const score = loadDaily(country.country)[today];
  todayButton.textContent = score === undefined ? copy.today.label : copy.today.done(score);
  if (seed === dailySeed(today)) todayButton.setAttribute('aria-current', 'true');
  else todayButton.removeAttribute('aria-current');
}

/** Before the item count on a daily cart: which day's it is. Empty for any other cart. */
function dayPrefix(): string {
  const day = dailyDate(seed);
  if (!day) return '';
  return `${day === localDate() ? copy.status.today(monthDay(day)) : copy.status.otherDay(longDate(day))} `;
}

/** What to say when a guess doesn't read as an amount: name the slip, then show the shape. */
function problemMessage(problem: GuessProblem): string {
  // Separator slips get an example that has both a thousands group and cents.
  return copy.problem[problem](money.format(problem === 'separators' ? 1042.5 : 42.5));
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

const here = () => formatHash({ country: country.country, seed });

function shareUrl(): string {
  return `${location.origin}${location.pathname}${here()}`;
}

/**
 * Start a cart. `push` adds it to the history so Back returns to the cart
 * before; the first cart of a visit replaces the entry instead.
 */
async function startRound(newSeed: string, push = false) {
  const thisRound = ++round;
  seed = newSeed;
  if (location.hash !== here()) history[push ? 'pushState' : 'replaceState'](null, '', here());
  cartLabel.textContent = seed;
  for (const b of copyButtons) b.textContent = COPY_LABEL;
  shareButton.textContent = copy.page.share;
  copied.textContent = '';
  lastResult = null;
  renderToday();

  cart = generateCart(country.items, rngFromSeed(seed));
  phase = 'dropping';
  document.body.dataset.phase = phase;
  status.textContent = copy.status.filling;
  status.classList.remove('is-replay');
  // Next cart (with its Copy link) and Skip hide themselves; park focus on the status line so it isn't lost.
  if (afterRow.contains(document.activeElement) || document.activeElement === skip) status.focus({ preventScroll: true });
  slot.replaceChildren();
  outcome.textContent = '';
  afterRow.hidden = true;
  announce.textContent = '';
  input.value = '';
  input.disabled = true;
  check.disabled = true;
  setError('');
  renderList(list, cart.lines, country.locale, reducedMotion() ? undefined : landingDelay);

  await dropItems(pile, stickers, cart.lines, rngFromSeed(`${seed}:pile`), BASE, country.locale);
  if (thisRound !== round) return;

  phase = 'guessing';
  document.body.dataset.phase = phase;
  const count = itemCount(cart.lines);
  // Say it now, not on the receipt: a link to a cart you've played won't count.
  const replay = loadPlayed(country.country).includes(seed);
  status.classList.toggle('is-replay', replay);
  status.textContent = dayPrefix() + (replay ? copy.status.replay(count) : copy.status.ready(count));
  input.disabled = false;
  check.disabled = false;
  input.focus({ preventScroll: true });
  // On small screens the list and tag sit below the cart: bring the tag up,
  // with Skip under it, so both ways on are within reach.
  bringIntoView(skip, 12);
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
  const replay = markPlayed(country.country, seed);
  const before = loadStats(country.country);
  let after: Stats | null = null;
  // Today's daily cart, played today and counted, keeps the streak going.
  const day = dailyDate(seed);
  let dailyStreak = 0;
  if (!replay) {
    after = { best: Math.max(before.best, result.score), sum: before.sum + result.score, count: before.count + 1 };
    saveStats(country.country, after);
    saveHistory(country.country, appendHistory(loadHistory(country.country), { seed, score: result.score, diff: result.diff }));
    if (day && day === localDate()) {
      const records = recordDaily(loadDaily(country.country), day, result.score);
      saveDaily(country.country, records);
      dailyStreak = streak(records, day);
    }
    renderTally();
  }
  lastResult = result;

  const thisRound = round;
  const receipt = buildReceipt({ cart, guess, result, money, seed, replay });
  slot.replaceChildren(receipt.node);
  // Keep the total and the grade in view while they play, with room for Next cart below.
  bringIntoView(receipt.node, 96);
  await receipt.play();
  if (thisRound !== round) return;
  outcome.textContent = outcomeLine(before, after, result.score) + (dailyStreak ? copy.outcome.daily(dailyStreak) : '');
  renderToday();
  announce.textContent = `${summary({ cart, guess, result, money })} ${outcome.textContent}`;
  afterRow.hidden = false;
  next.focus({ preventScroll: true });
  bringIntoView(afterRow, 16);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (phase !== 'guessing') return;
  const read = readGuess(input.value, country.locale);
  if ('problem' in read) {
    setError(problemMessage(read.problem));
    input.focus();
    bringIntoView(error, 16);
    return;
  }
  const guess = read.value;
  // A typo like an extra zero would sink the average for good, so question any
  // guess no cart this size could cost. Checking the same amount again keeps it.
  const lines = cart?.lines ?? [];
  const range = possibleRange(country.items, shapeOf(lines));
  const count = itemCount(lines);
  const outside = guess > range.max || guess < range.min;
  if (outside && warnedFor !== input.value) {
    warnedFor = input.value;
    const tooHigh = guess > range.max;
    setError(copy.outOfRange(money.format(guess), count, money.format(tooHigh ? range.max : range.min), tooHigh));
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

for (const button of copyButtons) {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareUrl());
      button.textContent = copy.linkCopied;
      // A label change on a focused button isn't reliably read out; say it in a status region.
      copied.textContent = copy.linkCopiedAnnounce;
      const copiedFor = seed;
      setTimeout(() => {
        if (seed !== copiedFor) return;
        button.textContent = COPY_LABEL;
        copied.textContent = '';
      }, 2500);
    } catch {
      button.textContent = shareUrl();
    }
  });
}

todayButton.addEventListener('click', () => {
  const todays = dailySeed(localDate());
  if (seed === todays) return;
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
  void startRound(todays, true);
});

shareButton.addEventListener('click', async () => {
  if (!lastResult) return;
  const entry = registry.find((c) => c.code === country.country);
  const text = shareText({ seed, code: country.country, country: entry ? countryName(entry) : country.country, result: lastResult });
  try {
    if ((await shareResult(text, shareUrl())) !== 'copied') return;
    shareButton.textContent = copy.share.copied;
    copied.textContent = copy.share.copiedAnnounce;
    const copiedFor = seed;
    setTimeout(() => {
      if (seed !== copiedFor) return;
      shareButton.textContent = copy.page.share;
      copied.textContent = '';
    }, 2500);
  } catch {
    /* no share sheet and no clipboard: nothing else to try */
  }
});

// Back from another tab, perhaps after midnight: today's cart may be a new one.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') renderToday();
});

// Another tab finished a cart: keep this tab's tally in step with it.
window.addEventListener('storage', (e) => {
  const watched = country ? [statsKey, dailyKey, historyKey].map((key) => key(country.country)) : [];
  if (e.key !== null && watched.includes(e.key)) {
    renderTally();
    renderToday();
  }
});

/** "Slovakia", from the browser's own region names in the UI language, else the registry's name. */
function countryName(entry: CountryEntry): string {
  try {
    return new Intl.DisplayNames(UI_LOCALE, { type: 'region' }).of(entry.code.toUpperCase()) ?? entry.name;
  } catch {
    return entry.name;
  }
}

/**
 * The "Shopping in" picker; with only one shop there's nothing to pick. Each
 * country carries its flag: where the browser lets a select's list be styled,
 * the list shows them; elsewhere the picture is ignored and the list is names.
 */
function renderPicker() {
  const options = registry.map((entry) => {
    const option = new Option(countryName(entry), entry.code);
    const flag = new Image();
    flag.src = BASE + entry.flag;
    flag.alt = '';
    option.prepend(flag);
    return option;
  });
  options.sort((a, b) => a.text.localeCompare(b.text, UI_LOCALE));
  picker.replaceChildren(...options);
  pickerWrap.hidden = registry.length < 2;
}

const monthOf = (asOf: string) =>
  new Date(`${asOf}-01T00:00:00`).toLocaleDateString(UI_LOCALE, { month: 'long', year: 'numeric' });

/** The footer's credit, one source after another, each with its month (and licence, where it asks for credit). */
function renderSources() {
  const say = copy.sources;
  const parts: (Node | string)[] = [say.lead];
  country.sources.forEach((s, i) => {
    if (i > 0) parts.push(say.between);
    if (s.url) {
      const a = document.createElement('a');
      a.href = s.url;
      a.textContent = s.label;
      parts.push(a);
    } else {
      parts.push(s.label);
    }
    parts.push(say.detail(monthOf(s.asOf), s.covers) + (s.license ? say.license(s.license) : ''));
  });
  parts.push(say.end, ...country.sources.flatMap((s) => (s.note ? [` ${s.note}`] : [])));
  source.replaceChildren(...parts);
}

/** Set the page up for a country's shop: its currency on the tag, its sources, its tally. */
function applyCountry(data: CountryData) {
  country = data;
  money = makeMoney(country.locale, country.currency);
  symbol.textContent = money.symbol;
  // The placeholder is written the country's way: "0.00" in the US, "0,00" in Slovakia.
  input.placeholder = money.format(0).replace(money.symbol, '').trim();
  // The symbol is drawn, not read: tell screen readers the currency in words, in the UI language.
  const name = new Intl.NumberFormat(UI_LOCALE, { style: 'currency', currency: country.currency, currencyDisplay: 'name' })
    .formatToParts(2)
    .find((p) => p.type === 'currency')?.value;
  currencyName.textContent = name ? copy.currencyName(name) : '';
  document.body.classList.toggle('symbol-after', !money.symbolFirst);
  document.body.dataset.country = country.country;
  picker.value = country.country;
  // The flag is drawn into the picker itself, so it opens the list just as the name does.
  const flag = registry.find((c) => c.code === country.country)?.flag;
  picker.style.setProperty('--flag', flag ? `url("${BASE}${flag}")` : 'none');
  renderSources();
  renderTally();
  renderToday();
}

let opening = 0;
/** Switch to another country's shop. False if its price list didn't load, or another switch overtook this one. */
async function openCountry(entry: CountryEntry): Promise<boolean> {
  if (country?.country === entry.code) return true;
  const ticket = ++opening;
  try {
    const data = await loadCountry(BASE, entry);
    if (ticket !== opening) return false;
    applyCountry(data);
    return true;
  } catch {
    if (ticket === opening) status.textContent = copy.status.loadFailed;
    return false;
  }
}

picker.addEventListener('change', async () => {
  const entry = registry.find((c) => c.code === picker.value);
  if (!entry) return;
  saveCountryPref(entry.code);
  if (await openCountry(entry)) void startRound(randomSeed(), true);
  else if (country) picker.value = country.country;
});

// Back, Forward, or a pasted link: open that cart, in its country.
window.addEventListener('hashchange', async () => {
  const route = parseHash(location.hash);
  if (!route || !country) return;
  // A link to a country this shop doesn't have yet plays its seed here, where we are.
  const entry = registry.find((c) => c.code === route.country);
  const moved = !!entry && entry.code !== country.country;
  if (moved && !(await openCountry(entry))) return;
  if (moved || route.seed !== seed) void startRound(route.seed);
});

async function boot() {
  applyPageCopy();
  try {
    registry = await loadRegistry(BASE);
  } catch {
    status.textContent = copy.status.loadFailed;
    return;
  }
  renderPicker();
  const route = parseHash(location.hash);
  const entry = pickCountry(registry, {
    route,
    saved: loadCountryPref(),
    languages: navigator.languages?.length ? navigator.languages : [navigator.language],
  });
  if (!(await openCountry(entry))) return;
  void startRound(route?.seed ?? randomSeed());
}

void boot();

// Once the game has loaded, it plays offline and installs like an app. Only in a
// production build: in development a worker would serve stale files.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${BASE}sw.js`).catch(() => {
      /* no worker (private mode, blocked): the game still plays online */
    });
  });
}
