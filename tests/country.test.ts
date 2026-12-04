import { describe, expect, it } from 'vitest';
import { pickCountry } from '../src/country';
import type { CountryEntry } from '../src/types';

const entry = (code: string, locale: string): CountryEntry => ({ code, name: code, currency: 'EUR', locale, file: `${code}.json`, flag: `art/flags/${code}.svg` });
const registry = [entry('us', 'en-US'), entry('sk', 'sk-SK'), entry('cz', 'cs-CZ')];
const pick = (hints: Partial<Parameters<typeof pickCountry>[1]>) =>
  pickCountry(registry, { route: null, saved: null, languages: [], ...hints }).code;

describe('pickCountry', () => {
  it('follows the link first: a link without a country is a US cart', () => {
    expect(pick({ route: { country: 'cz', seed: 'x' }, saved: 'sk', languages: ['sk'] })).toBe('cz');
    expect(pick({ route: { country: 'us', seed: 'x' }, saved: 'sk', languages: ['sk'] })).toBe('us');
  });

  it('then the country picked last time', () => {
    expect(pick({ saved: 'sk', languages: ['cs-CZ'] })).toBe('sk');
  });

  it('ignores a link or saved choice for a shop that does not exist', () => {
    expect(pick({ route: { country: 'xx', seed: 'x' }, saved: 'zz', languages: ['cs'] })).toBe('cz');
  });

  it('then the browser languages, by region before language', () => {
    expect(pick({ languages: ['sk-SK', 'en'] })).toBe('sk');
    expect(pick({ languages: ['en-SK'] })).toBe('sk');
    expect(pick({ languages: ['cs'] })).toBe('cz');
    expect(pick({ languages: ['de-DE', 'cs-CZ'] })).toBe('cz');
    expect(pick({ languages: ['en-GB'] })).toBe('us');
  });

  it('falls back to the first shop', () => {
    expect(pick({ languages: ['de-DE', 'fr'] })).toBe('us');
    expect(pick({})).toBe('us');
  });
});
