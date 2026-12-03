import { copy } from './copy';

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
  const say = copy.outcome;
  if (!after) return say.notCounted;
  if (after.count === 1) return say.first(score);
  const was = average(before);
  const now = average(after);
  const avg = now === was ? say.holds(now) : say.moved(was, now);
  const best = score > before.best ? say.newBest(score) : '';
  return `${best}${say.over(avg, after.count)}`;
}
