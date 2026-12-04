import { describe, expect, it } from 'vitest';
import { DAILY_LIMIT, dailyDate, dailySeed, localDate, recordDaily, streak } from '../src/daily';
import { randomSeed } from '../src/rng';

describe('daily seeds', () => {
  it('names the day, on the player\'s own calendar', () => {
    expect(localDate(new Date(2026, 11, 4, 23, 59))).toBe('2026-12-04');
    expect(localDate(new Date(2027, 0, 1, 0, 0))).toBe('2027-01-01');
    expect(dailySeed('2026-12-04')).toBe('d-2026-12-04');
  });

  it('reads the day back from a daily seed, and only from a real day', () => {
    expect(dailyDate('d-2026-12-04')).toBe('2026-12-04');
    expect(dailyDate('d-2028-02-29')).toBe('2028-02-29');
    expect(dailyDate('d-2026-02-29')).toBeNull();
    expect(dailyDate('d-2026-13-01')).toBeNull();
    expect(dailyDate('abc123')).toBeNull();
  });

  it('never mistakes a random seed for a daily one', () => {
    for (let i = 0; i < 200; i++) expect(dailyDate(randomSeed())).toBeNull();
  });
});

describe('streak', () => {
  const played = (...days: string[]) => Object.fromEntries(days.map((d) => [d, 80]));

  it('is zero with nothing played, and one for today alone', () => {
    expect(streak({}, '2026-12-04')).toBe(0);
    expect(streak(played('2026-12-04'), '2026-12-04')).toBe(1);
  });

  it('counts days in a row ending today', () => {
    expect(streak(played('2026-12-02', '2026-12-03', '2026-12-04'), '2026-12-04')).toBe(3);
  });

  it('is still alive on a day not played yet, until the day is over', () => {
    expect(streak(played('2026-12-02', '2026-12-03'), '2026-12-04')).toBe(2);
    expect(streak(played('2026-12-02', '2026-12-03'), '2026-12-05')).toBe(0);
  });

  it('stops at a gap', () => {
    expect(streak(played('2026-11-30', '2026-12-02', '2026-12-03', '2026-12-04'), '2026-12-04')).toBe(3);
  });

  it('runs across the end of a month, a year and a leap day', () => {
    expect(streak(played('2026-11-30', '2026-12-01'), '2026-12-01')).toBe(2);
    expect(streak(played('2026-12-31', '2027-01-01'), '2027-01-01')).toBe(2);
    expect(streak(played('2028-02-28', '2028-02-29', '2028-03-01'), '2028-03-01')).toBe(3);
  });

  it('ignores anything that is not a day', () => {
    expect(streak({ ...played('2026-12-04'), junk: 50 }, '2026-12-04')).toBe(1);
  });
});

describe('recordDaily', () => {
  it('adds a day without touching the rest', () => {
    const records = { '2026-12-03': 70 };
    expect(recordDaily(records, '2026-12-04', 85)).toEqual({ '2026-12-03': 70, '2026-12-04': 85 });
    expect(records).toEqual({ '2026-12-03': 70 });
  });

  it(`keeps only the newest ${DAILY_LIMIT} days`, () => {
    let records = {};
    const start = Date.UTC(2025, 0, 1);
    for (let i = 0; i < DAILY_LIMIT + 10; i++) records = recordDaily(records, new Date(start + i * 86_400_000).toISOString().slice(0, 10), 50);
    const days = Object.keys(records).sort();
    expect(days).toHaveLength(DAILY_LIMIT);
    expect(days[0]).toBe(new Date(start + 10 * 86_400_000).toISOString().slice(0, 10));
  });
});
