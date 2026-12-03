import { describe, expect, it } from 'vitest';
import { outcomeLine } from '../src/stats';

const before = { best: 80, sum: 120, count: 2 }; // average 60

describe('outcomeLine', () => {
  it('says a replay does not count', () => {
    expect(outcomeLine(before, null, 100)).toBe('Played before, so this one doesn’t count.');
  });

  it('welcomes the first cart', () => {
    expect(outcomeLine({ best: 0, sum: 0, count: 0 }, { best: 70, sum: 70, count: 1 }, 70)).toBe(
      'Your first cart: 70. Every first guess at a cart counts.',
    );
  });

  it('marks a new best and the move in the average', () => {
    expect(outcomeLine(before, { best: 90, sum: 210, count: 3 }, 90)).toBe(
      'New best: 90. Average up from 60 to 70 over 3 carts.',
    );
    expect(outcomeLine(before, { best: 80, sum: 150, count: 3 }, 30)).toBe('Average down from 60 to 50 over 3 carts.');
    expect(outcomeLine(before, { best: 80, sum: 180, count: 3 }, 60)).toBe('Average holds at 60 over 3 carts.');
  });
});
