/** Best and average scores, kept per country in this browser. */
export interface Stats {
  best: number;
  sum: number;
  count: number;
}

const average = (s: Stats) => Math.round(s.sum / s.count);

/**
 * What this round did to the tally, as a line of pencil under the receipt.
 * `after` is null when the round didn't count (a cart played before).
 */
export function outcomeLine(before: Stats, after: Stats | null, score: number): string {
  if (!after) return 'Played before, so this one doesn’t count.';
  if (after.count === 1) return `Your first cart: ${score}. Every first guess at a cart counts.`;
  const was = average(before);
  const now = average(after);
  const avg =
    now === was ? `Average holds at ${now}` : `Average ${now > was ? 'up' : 'down'} from ${was} to ${now}`;
  const best = score > before.best ? `New best: ${score}. ` : '';
  return `${best}${avg} over ${after.count} carts.`;
}
