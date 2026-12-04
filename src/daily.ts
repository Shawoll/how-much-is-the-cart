/**
 * The daily cart: one cart per country per day that everyone gets. It's an
 * ordinary seed, "d-2026-12-04", so its link works like any other cart's, and
 * random seeds can't collide with it (their alphabet has no hyphen). "Today"
 * is the player's own calendar day, like a paper's daily puzzle.
 */
const DAILY = /^d-(\d{4})-(\d{2})-(\d{2})$/;

/** A date as "YYYY-MM-DD", on the player's own calendar. */
export function localDate(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const dailySeed = (date: string): string => `d-${date}`;

/** Day number of a "YYYY-MM-DD" date, or NaN if it isn't a real one (no 31 February). */
function dayNumber(date: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return Number.NaN;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = Date.UTC(y, mo - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return Number.NaN;
  return t / 86_400_000;
}

/** The day a daily seed is for, or null if the seed isn't a daily cart. */
export function dailyDate(seed: string): string | null {
  const m = DAILY.exec(seed);
  if (!m) return null;
  const date = `${m[1]}-${m[2]}-${m[3]}`;
  return Number.isNaN(dayNumber(date)) ? null : date;
}

/** Daily results kept in this browser: day → score. */
export type DailyRecords = Record<string, number>;

/** How many days of results to keep: more than a year of streak. */
export const DAILY_LIMIT = 400;

/** Add a day's score, keeping only the newest DAILY_LIMIT days. */
export function recordDaily(records: DailyRecords, date: string, score: number): DailyRecords {
  const next = { ...records, [date]: score };
  const days = Object.keys(next).sort();
  return Object.fromEntries(days.slice(-DAILY_LIMIT).map((d) => [d, next[d]]));
}

/**
 * Days in a row with a daily cart played, ending today, or yesterday if today's
 * isn't done yet (a streak isn't broken until the day is over).
 */
export function streak(records: DailyRecords, today: string): number {
  const played = new Set(Object.keys(records).map(dayNumber).filter((n) => !Number.isNaN(n)));
  let day = dayNumber(today);
  if (!played.has(day)) day -= 1;
  let n = 0;
  while (played.has(day)) {
    n++;
    day -= 1;
  }
  return n;
}
