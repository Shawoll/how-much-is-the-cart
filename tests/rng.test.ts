import { describe, expect, it } from 'vitest';
import { hashSeed, mulberry32, randInt, randomSeed, rngFromSeed } from '../src/rng';

describe('rng', () => {
  it('is deterministic for a given seed', () => {
    const a = rngFromSeed('abc123');
    const b = rngFromSeed('abc123');
    const seqA = Array.from({ length: 20 }, a);
    const seqB = Array.from({ length: 20 }, b);
    expect(seqA).toEqual(seqB);
  });

  it('differs between seeds', () => {
    expect(rngFromSeed('abc123')()).not.toEqual(rngFromSeed('abc124')());
  });

  it('returns floats in [0, 1)', () => {
    const r = mulberry32(42);
    for (let i = 0; i < 10_000; i++) {
      const x = r();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });

  it('hashes strings to unsigned 32-bit ints', () => {
    const h = hashSeed('hello');
    expect(Number.isInteger(h)).toBe(true);
    expect(h).toBeGreaterThanOrEqual(0);
    expect(h).toBeLessThan(2 ** 32);
  });

  it('randInt stays inclusive within bounds and hits both ends', () => {
    const r = mulberry32(7);
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) {
      const n = randInt(r, 6, 14);
      expect(n).toBeGreaterThanOrEqual(6);
      expect(n).toBeLessThanOrEqual(14);
      seen.add(n);
    }
    expect(seen.has(6)).toBe(true);
    expect(seen.has(14)).toBe(true);
  });

  it('randomSeed makes short url-safe seeds', () => {
    const s = randomSeed();
    expect(s).toMatch(/^[a-z0-9]{6}$/);
  });
});
