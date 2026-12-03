import { describe, expect, it } from 'vitest';
import { parseGuess, readGuess, scoreGuess, tierFor, TIER_FLOORS } from '../src/score';

describe('parseGuess', () => {
  it.each([
    ['42', 42],
    ['42.5', 42.5],
    ['$42.50', 42.5],
    ['1,042.50', 1042.5],
    ['$1,042.50', 1042.5],
    ['  87 ', 87],
    ['.99', 0.99],
    ['0', 0],
    ['4,250', 4250],
    ['1,234,567', 1234567],
    ['42 dollars', 42],
    ['US$42', 42],
  ])('parses %s', (input, expected) => {
    expect(parseGuess(input)).toBe(expected);
  });

  it.each(['', 'abc', '$', '.', '1.2.3', '-5', '$-5', '−5', '1e5', '4e2', '12abc34', '12,345,67', '1,2.5', '1.2,3,4', '1,0000'])(
    'rejects %s',
    (input) => {
      expect(parseGuess(input)).toBeNull();
    },
  );

  it.each([
    ['42,50', 42.5],
    ['42,5', 42.5],
    ['$42,50', 42.5],
    ['1.042,50', 1042.5],
    ['1 042,50', 1042.5],
    ["1'042.50", 1042.5],
    ['42.', 42],
  ])('reads a decimal comma or other grouping in %s', (input, expected) => {
    expect(parseGuess(input)).toBe(expected);
  });

  it('lets the locale settle "1,042" vs "1.042"', () => {
    expect(parseGuess('1,042', 'en-US')).toBe(1042);
    expect(parseGuess('1.042', 'en-US')).toBe(1.042);
    expect(parseGuess('1.042', 'de-DE')).toBe(1042);
    expect(parseGuess('1,042', 'de-DE')).toBe(1.042);
  });

  it('respects other locales', () => {
    expect(parseGuess('1.042,50 €', 'de-DE')).toBe(1042.5);
  });
});

describe('readGuess', () => {
  it.each([
    ['', 'empty'],
    ['abc', 'empty'],
    ['$', 'empty'],
    ['.', 'empty'],
    ['-5', 'negative'],
    ['$-5', 'negative'],
    ['−5', 'negative'],
    ['-1e5', 'negative'],
    ['1e5', 'letters'],
    ['12abc34', 'letters'],
    ['1,0000', 'separators'],
    ['1.2.3', 'separators'],
    ['12,345,67', 'separators'],
    ['1,2.5', 'separators'],
  ])('says what is wrong with %s', (input, problem) => {
    expect(readGuess(input)).toEqual({ problem });
  });

  it('returns the value when it reads', () => {
    expect(readGuess('$42.50')).toEqual({ value: 42.5 });
  });
});

describe('scoreGuess', () => {
  it('gives 100 for an exact guess', () => {
    expect(scoreGuess(50, 50)).toEqual({ score: 100, diff: 0, tier: 'Bullseye' });
  });

  it('gives 0 at 50% off either way', () => {
    expect(scoreGuess(25, 50).score).toBe(0);
    expect(scoreGuess(75, 50).score).toBe(0);
  });

  it('is linear in between', () => {
    expect(scoreGuess(45, 50).score).toBe(80); // 10% under
    expect(scoreGuess(55, 50).score).toBe(80); // 10% over
  });

  it('signs the diff', () => {
    expect(scoreGuess(45, 50).diff).toBeCloseTo(-0.1);
    expect(scoreGuess(60, 50).diff).toBeCloseTo(0.2);
  });

  it('floors at 0 for a guess of 0 and for huge guesses', () => {
    expect(scoreGuess(0, 50).score).toBe(0);
    expect(scoreGuess(1e9, 50).score).toBe(0);
  });

  it('lists the tier floors the receipt prints, highest first', () => {
    expect(TIER_FLOORS.map(([, f]) => f)).toEqual([95, 80, 50]);
    for (const [name, floor] of TIER_FLOORS) {
      expect(tierFor(floor)).toBe(name);
      expect(tierFor(floor - 1)).not.toBe(name);
    }
  });

  it('maps scores to tiers', () => {
    expect(tierFor(100)).toBe('Bullseye');
    expect(tierFor(95)).toBe('Bullseye');
    expect(tierFor(94)).toBe('Close');
    expect(tierFor(80)).toBe('Close');
    expect(tierFor(79)).toBe('Ballpark');
    expect(tierFor(50)).toBe('Ballpark');
    expect(tierFor(49)).toBe('Way off');
    expect(tierFor(0)).toBe('Way off');
  });
});
