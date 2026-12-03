/**
 * Parse a typed guess. Accepts "42", "42.5", "$42.50", "1,042.50", " 42 ", and
 * the other half of the world's habits too: "42,50", "1.042,50 €", "1 042,50",
 * "1'042.50". Returns null if it isn't a plain, non-negative amount ("1e5",
 * "-5", "1.2.3", "12,345,67", "1,0000").
 *
 * Separators are read from the number itself where they can be: with both "."
 * and "," present the last one is the decimal point; one separator followed by
 * one or two digits is a decimal point. Only "1,042" / "1.042" (exactly three
 * digits after a lone separator) is ambiguous, and there the locale decides.
 */
export function parseGuess(input: string, locale = 'en-US'): number | null {
  const group = new Intl.NumberFormat(locale).formatToParts(1234.5).find((p) => p.type === 'group')?.value ?? ',';

  // Spaces and apostrophes only ever group digits ("1 042", "1'042").
  const s = input.trim().replace(/[\s'’]/g, '');
  // A currency sign or code may sit before or after the number ("$42", "US$42",
  // "42€", "42kr"), never inside it: that's how "1e5" is turned away.
  const m = /^([^\d.,]*)([\d.,]*)([^\d.,]*)$/.exec(s);
  if (!m) return null;
  const [, before, body, after] = m;
  if (/[-−]/.test(before + after) || !/\d/.test(body)) return null;

  const seps = body.match(/[.,]/g) ?? [];
  const last = Math.max(body.lastIndexOf('.'), body.lastIndexOf(','));
  let decimalAt = -1;
  if (seps.length > 0) {
    const lastSep = body[last];
    const both = new Set(seps).size === 2;
    const digitsAfter = body.length - last - 1;
    if (both) decimalAt = last;
    else if (seps.length === 1 && !(digitsAfter === 3 && lastSep === group)) decimalAt = last;
  }

  const whole = decimalAt < 0 ? body : body.slice(0, decimalAt);
  const cents = decimalAt < 0 ? '' : body.slice(decimalAt + 1);
  // "1,0000" is neither cents nor a thousands group: most likely a slip.
  if (cents.length > 3) return null;
  // Whatever is left in the whole part must be proper thousands groups.
  const groups = whole.split(/[.,]/);
  if (groups.length > 1) {
    if (new Set(whole.match(/[.,]/g)).size > 1) return null;
    if (groups[0] === '' || groups[0].length > 3 || groups.slice(1).some((g) => g.length !== 3)) return null;
  }

  const n = Number(`${groups.join('') || '0'}.${cents || '0'}`);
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
