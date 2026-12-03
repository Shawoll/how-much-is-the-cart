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
  const read = readGuess(input, locale);
  return 'value' in read ? read.value : null;
}

/**
 * Why a guess didn't read as an amount, so the message can say what to fix:
 * nothing typed (or no digits), a minus sign, letters inside the number
 * ("1e5"), or separators that don't make an amount ("1,0000", "1.2.3").
 */
export type GuessProblem = 'empty' | 'negative' | 'letters' | 'separators';

/** parseGuess, but says what was wrong when it can't read the guess. */
export function readGuess(input: string, locale = 'en-US'): { value: number } | { problem: GuessProblem } {
  const group = new Intl.NumberFormat(locale).formatToParts(1234.5).find((p) => p.type === 'group')?.value ?? ',';

  // Spaces and apostrophes only ever group digits ("1 042", "1'042").
  const s = input.trim().replace(/[\s'’]/g, '');
  // A currency sign or code may sit before or after the number ("$42", "US$42",
  // "42€", "42kr"), never inside it: that's how "1e5" is turned away.
  if (!/\d/.test(s)) return { problem: 'empty' };
  const m = /^([^\d.,]*)([\d.,]*)([^\d.,]*)$/.exec(s);
  if (!m) return { problem: /^[-−]/.test(s) ? 'negative' : 'letters' };
  const [, before, body, after] = m;
  if (/[-−]/.test(before + after)) return { problem: 'negative' };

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
  if (cents.length > 3) return { problem: 'separators' };
  // Whatever is left in the whole part must be proper thousands groups.
  const groups = whole.split(/[.,]/);
  if (groups.length > 1) {
    if (new Set(whole.match(/[.,]/g)).size > 1) return { problem: 'separators' };
    if (groups[0] === '' || groups[0].length > 3 || groups.slice(1).some((g) => g.length !== 3)) {
      return { problem: 'separators' };
    }
  }

  const n = Number(`${groups.join('') || '0'}.${cents || '0'}`);
  return Number.isFinite(n) ? { value: n } : { problem: 'separators' };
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

/** The lowest score each tier takes; below the last one is Way off. */
export const TIER_FLOORS: ReadonlyArray<readonly [Tier, number]> = [
  ['Bullseye', 95],
  ['Close', 80],
  ['Ballpark', 50],
];

export function tierFor(score: number): Tier {
  return TIER_FLOORS.find(([, floor]) => score >= floor)?.[0] ?? 'Way off';
}
