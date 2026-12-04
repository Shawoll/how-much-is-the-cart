/**
 * The player's counted guesses, newest last, kept per country in this browser,
 * so the tally can say which way they tend to miss and how their scores are
 * going. Best and average stay in Stats, which older visits already have.
 */
export interface HistoryEntry {
  seed: string;
  score: number;
  /** Signed fraction off, as in ScoreResult: negative means the guess was low. */
  diff: number;
}

/** How many guesses to keep. */
export const HISTORY_LIMIT = 200;
/** How many counted guesses before the tally reads anything into them. */
export const HISTORY_MIN = 5;
/** How many of the latest guesses the lean and the trend line look at. */
export const RECENT = 20;
/** A typical miss under this many percent isn't a lean. */
export const LEAN_FLOOR = 3;

/** Add a counted guess, keeping only the newest HISTORY_LIMIT. */
export function appendHistory(history: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  return [...history, entry].slice(-HISTORY_LIMIT);
}

/** Which way the player tends to miss, by a whole percent ("8%" is 0.08). */
export type Lean = { way: 'low' | 'high'; by: number } | { way: 'none' };

/**
 * The median signed miss of the latest guesses, so one wild guess can't tip
 * it. Rounded to a whole percent before the floor applies, so the tally never
 * says "3% low" about a miss it counted as none. Null until there are enough.
 */
export function lean(history: HistoryEntry[]): Lean | null {
  if (history.length < HISTORY_MIN) return null;
  const diffs = history.slice(-RECENT).map((e) => e.diff).sort((a, b) => a - b);
  const mid = diffs.length >> 1;
  const median = diffs.length % 2 ? diffs[mid] : (diffs[mid - 1] + diffs[mid]) / 2;
  const whole = Math.round(Math.abs(median) * 100);
  if (whole < LEAN_FLOOR) return { way: 'none' };
  return { way: median < 0 ? 'low' : 'high', by: whole / 100 };
}

/** The latest scores, oldest first, for the trend line. Empty until there are enough. */
export function recentScores(history: HistoryEntry[]): number[] {
  return history.length < HISTORY_MIN ? [] : history.slice(-RECENT).map((e) => e.score);
}
