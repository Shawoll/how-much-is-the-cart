import type { Stats } from './stats';
import type { DailyRecords } from './daily';
import type { HistoryEntry } from './history';

/**
 * Everything the game remembers lives in this browser's localStorage, per
 * country. Storage can be blocked or full, so every read falls back to a fresh
 * start and every write may quietly fail.
 */
const PREFIX = 'how-much-is-the-cart';

export const statsKey = (country: string) => `${PREFIX}:stats:${country}`;
const countryKey = `${PREFIX}:country`;
export const playedKey = (country: string) => `${PREFIX}:played:${country}`;
export const dailyKey = (country: string) => `${PREFIX}:daily:${country}`;
export const historyKey = (country: string) => `${PREFIX}:history:${country}`;

/** How many played carts to remember. Older ones may count again, which is harmless. */
export const PLAYED_LIMIT = 500;

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null; /* storage blocked or corrupt: start fresh */
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked or full: it just won't persist */
  }
}

/** Daily cart scores in a country, by day. Anything that isn't a day and a score is dropped. */
export function loadDaily(country: string): DailyRecords {
  const raw = read(dailyKey(country));
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).filter(([day, score]) => /^\d{4}-\d{2}-\d{2}$/.test(day) && typeof score === 'number' && Number.isFinite(score)),
  );
}

export function saveDaily(country: string, records: DailyRecords): void {
  write(dailyKey(country), records);
}

/** Counted guesses in a country, oldest first. Entries that don't hold a seed, a score and a miss are dropped. */
export function loadHistory(country: string): HistoryEntry[] {
  const list = read(historyKey(country));
  if (!Array.isArray(list)) return [];
  const num = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
  return list
    .filter((e): e is HistoryEntry => !!e && typeof e === 'object' && typeof e.seed === 'string' && num(e.score) && num(e.diff))
    .map(({ seed, score, diff }) => ({ seed, score, diff }));
}

export function saveHistory(country: string, history: HistoryEntry[]): void {
  write(historyKey(country), history);
}

/** The country the player picked last, if they ever did. */
export function loadCountryPref(): string | null {
  const code = read(countryKey);
  return typeof code === 'string' ? code : null;
}

export function saveCountryPref(code: string): void {
  write(countryKey, code);
}

export function loadStats(country: string): Stats {
  const s = read(statsKey(country)) as Partial<Stats> | null;
  const ok = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  if (s && ok(s.best) && ok(s.sum) && ok(s.count)) return { best: s.best, sum: s.sum, count: s.count };
  return { best: 0, sum: 0, count: 0 };
}

export function saveStats(country: string, s: Stats): void {
  write(statsKey(country), s);
}

export function loadPlayed(country: string): string[] {
  const list = read(playedKey(country));
  return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : [];
}

/** Record a cart as played; true if it was played before (a replay, which doesn't count). */
export function markPlayed(country: string, seed: string): boolean {
  const played = loadPlayed(country);
  if (played.includes(seed)) return true;
  write(playedKey(country), [...played, seed].slice(-PLAYED_LIMIT));
  return false;
}
