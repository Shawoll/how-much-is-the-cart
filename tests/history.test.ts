import { describe, expect, it } from 'vitest';
import { appendHistory, HISTORY_LIMIT, lean, recentScores, type HistoryEntry } from '../src/history';
import { TREND, trendPoints, trendWidth } from '../src/trend';
import { copy } from '../src/copy';

/** Guesses that missed by these fractions (negative = low), scored as the game scores them. */
const misses = (...diffs: number[]): HistoryEntry[] =>
  diffs.map((diff, i) => ({ seed: `s${i}`, score: Math.max(0, Math.round(100 - 200 * Math.abs(diff))), diff }));

describe('appendHistory', () => {
  it('adds the newest last without changing the old list', () => {
    const old = misses(0.1);
    const next = appendHistory(old, { seed: 'new', score: 90, diff: -0.05 });
    expect(next.map((e) => e.seed)).toEqual(['s0', 'new']);
    expect(old).toHaveLength(1);
  });

  it('keeps only the newest guesses', () => {
    let history: HistoryEntry[] = [];
    for (let i = 0; i < HISTORY_LIMIT + 5; i++) history = appendHistory(history, { seed: `c${i}`, score: 50, diff: 0 });
    expect(history).toHaveLength(HISTORY_LIMIT);
    expect(history[0].seed).toBe('c5');
    expect(history.at(-1)?.seed).toBe(`c${HISTORY_LIMIT + 4}`);
  });
});

describe('lean', () => {
  it('says nothing until five guesses have counted', () => {
    expect(lean([])).toBeNull();
    expect(lean(misses(-0.1, -0.1, -0.1, -0.1))).toBeNull();
    expect(lean(misses(-0.1, -0.1, -0.1, -0.1, -0.1))).toEqual({ way: 'low', by: 0.1 });
  });

  it('reads the typical miss, high or low, to a whole percent', () => {
    expect(lean(misses(0.08, 0.12, 0.081, 0.05, 0.2))).toEqual({ way: 'high', by: 0.08 });
    expect(lean(misses(-0.06, -0.074, -0.02, -0.3, -0.07, -0.01))).toEqual({ way: 'low', by: 0.07 }); // median of six
  });

  it('calls a typical miss under 3% no lean, whichever way the misses go', () => {
    expect(lean(misses(0.2, -0.2, 0.01, -0.01, 0.0))).toEqual({ way: 'none' });
    expect(lean(misses(-0.02, -0.02, -0.02, -0.02, -0.02))).toEqual({ way: 'none' });
    // 2.6% rounds to 3%, and is said as 3%: the floor and the words agree.
    expect(lean(misses(-0.026, -0.026, -0.026, -0.026, -0.026))).toEqual({ way: 'low', by: 0.03 });
  });

  it('is not tipped by one wild guess', () => {
    expect(lean(misses(-0.1, -0.12, -0.09, -0.1, 4))).toEqual({ way: 'low', by: 0.1 });
  });

  it('looks only at the latest twenty', () => {
    const history = [...misses(...Array(30).fill(0.25)), ...misses(...Array(20).fill(-0.05))];
    expect(lean(history)).toEqual({ way: 'low', by: 0.05 });
  });
});

describe('recentScores', () => {
  it('is empty until five guesses have counted, then the latest twenty, oldest first', () => {
    expect(recentScores(misses(0.1, 0.1, 0.1, 0.1))).toEqual([]);
    const history = misses(...Array.from({ length: 25 }, (_, i) => i / 100));
    const scores = recentScores(history);
    expect(scores).toHaveLength(20);
    expect(scores[0]).toBe(history[5].score);
    expect(scores.at(-1)).toBe(history[24].score);
  });
});

describe('trend line', () => {
  it('puts 100 at the top, 0 at the bottom, one step a cart', () => {
    const points = trendPoints([100, 0, 50, 140, -3]);
    expect(points[0]).toEqual([TREND.pad, TREND.top]);
    expect(points[1]).toEqual([TREND.pad + TREND.step, TREND.bottom]);
    expect(points[2][1]).toBe((TREND.top + TREND.bottom) / 2);
    // Out of range can't happen, but it would stay on the line.
    expect(points[3][1]).toBe(TREND.top);
    expect(points[4][1]).toBe(TREND.bottom);
  });

  it('grows with the carts and leaves room for the dot at both ends', () => {
    expect(trendWidth(20)).toBe(2 * TREND.pad + 19 * TREND.step);
    const last = trendPoints(Array(20).fill(50)).at(-1)!;
    expect(trendWidth(20) - last[0]).toBe(TREND.pad);
  });

  it('reads the scores out in order', () => {
    expect(copy.trend.values([40, 55, 70])).toBe('Oldest first: 40, 55, and 70.');
    expect(copy.trend.label(12)).toBe('Last 12 scores');
  });
});
