import { describe, expect, it } from 'vitest';
import { formatHash, parseHash } from '../src/route';

describe('parseHash', () => {
  it('reads a v1 link as a US cart', () => {
    expect(parseHash('#seed=abc123')).toEqual({ country: 'us', seed: 'abc123' });
  });

  it('reads the country when there is one', () => {
    expect(parseHash('#c=sk&seed=abc123')).toEqual({ country: 'sk', seed: 'abc123' });
    expect(parseHash('#seed=q7k2mp&c=CZ')).toEqual({ country: 'cz', seed: 'q7k2mp' });
  });

  it('keeps daily seeds whole', () => {
    expect(parseHash('#c=cz&seed=d-2026-12-03')).toEqual({ country: 'cz', seed: 'd-2026-12-03' });
  });

  it('drops trailing junk like v1 did, and caps the seed at 32 characters', () => {
    expect(parseHash('#seed=abc123.')).toEqual({ country: 'us', seed: 'abc123' });
    expect(parseHash(`#seed=${'a'.repeat(40)}`)?.seed).toBe('a'.repeat(32));
  });

  it('falls back to the US for a country code that is not one', () => {
    expect(parseHash('#c=svk&seed=abc')).toEqual({ country: 'us', seed: 'abc' });
  });

  it('is null when there is no cart in the hash', () => {
    expect(parseHash('')).toBeNull();
    expect(parseHash('#')).toBeNull();
    expect(parseHash('#seed=')).toBeNull();
    expect(parseHash('#c=sk')).toBeNull();
  });
});

describe('formatHash', () => {
  it('writes US links the v1 way', () => {
    expect(formatHash({ country: 'us', seed: 'abc123' })).toBe('#seed=abc123');
  });

  it('names any other country', () => {
    expect(formatHash({ country: 'sk', seed: 'abc123' })).toBe('#c=sk&seed=abc123');
  });

  it('round-trips', () => {
    for (const r of [{ country: 'us', seed: 'x' }, { country: 'cz', seed: 'd-2026-01-31' }]) {
      expect(parseHash(formatHash(r))).toEqual(r);
    }
  });
});
