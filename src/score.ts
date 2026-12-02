/**
 * Parse a typed guess. Accepts "42", "42.5", "$42.50", "1,042.50", " 42 ".
 * The locale's group and decimal separators are respected, so de-DE "1.042,50"
 * also works once other countries arrive. Returns null if it isn't a number.
 */
export function parseGuess(input: string, locale = 'en-US'): number | null {
  const parts = new Intl.NumberFormat(locale).formatToParts(1234.5);
  const group = parts.find((p) => p.type === 'group')?.value ?? ',';
  const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';

  let s = input.trim().replace(/[\s  ]/g, '');
  // Strip currency symbols and letters (e.g. "$", "US$", "€", "kr").
  s = s.replace(/[^\d.,\-]/g, '');
  if (!s) return null;

  s = s.split(group).join('');
  if (decimal !== '.') s = s.split(decimal).join('.');
  if (!/^\d*\.?\d*$/.test(s) || s === '.') return null;

  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export type Tier = 'Bullseye' | 'Close' | 'Ballpark' | 'Way off';

export interface ScoreResult {
  score: number;
  /** Signed fraction off: negative = under, positive = over. */
  diff: number;
  tier: Tier;
}

/** 100 for an exact guess, falling linearly to 0 at 50% off. */
export function scoreGuess(guess: number, total: number): ScoreResult {
  if (total <= 0) return { score: guess === total ? 100 : 0, diff: 0, tier: guess === total ? 'Bullseye' : 'Way off' };
  const diff = (guess - total) / total;
  const score = Math.max(0, Math.round(100 - 200 * Math.abs(diff)));
  return { score, diff, tier: tierFor(score) };
}

export function tierFor(score: number): Tier {
  if (score >= 95) return 'Bullseye';
  if (score >= 80) return 'Close';
  if (score >= 50) return 'Ballpark';
  return 'Way off';
}
