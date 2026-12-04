import { copy } from './copy';
import { dailyDate } from './daily';
import { longDate, percent } from './format';
import type { ScoreResult } from './score';

export interface ShareInput {
  seed: string;
  /** The country's name in the UI language: "Slovakia". */
  country: string;
  result: ScoreResult;
}

/**
 * What a player sends a friend: which cart, the score and which way they
 * missed, but never the total or the gap in money, so the friend still has a
 * cart to guess. The link goes alongside.
 */
export function shareText({ seed, country, result }: ShareInput): string {
  const say = copy.share;
  const date = dailyDate(seed);
  const which = date ? say.daily(longDate(date), country) : say.cart(seed, country);
  const off = Math.abs(result.diff);
  const miss = off < 0.005 ? say.exact : say.off(percent(off), result.diff > 0);
  return `${say.title} ${which}\n${say.score(result.score, copy.tiers[result.tier])} ${miss}`;
}

/**
 * Hand the result to the system share sheet where there is one, else copy it.
 * Resolves 'shared', 'copied', or 'cancelled' if the player closed the sheet.
 */
export async function shareResult(text: string, url: string): Promise<'shared' | 'copied' | 'cancelled'> {
  const data = { text, url };
  if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
    try {
      await navigator.share(data);
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
      // Not allowed here (no user gesture, a desktop without a sheet): copy instead.
    }
  }
  await navigator.clipboard.writeText(`${text}\n${url}`);
  return 'copied';
}
