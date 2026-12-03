import { describe, expect, it } from 'vitest';
import { generateCart, MAX_ITEMS, MIN_ITEMS, possibleRange, unitCount } from '../src/cart';
import { rngFromSeed } from '../src/rng';
import { CATEGORIES, type CountryData, type CountryEntry, type Item } from '../src/types';

/**
 * Every price list in the registry, checked the same way, so a new country
 * can't ship a typo the US list would have been caught for.
 */
const dataFiles = import.meta.glob<unknown>('../public/data/*.json', { eager: true, import: 'default' });
/** Every picture on disk, as the path an item would name ("art/items/milk.svg"). Not loaded, just listed. */
const pictures = new Set(Object.keys(import.meta.glob('../public/{art,photos}/**/*')).map((k) => k.replace('../public/', '')));
const data = <T>(file: string): T | undefined => dataFiles[`../public/data/${file}`] as T | undefined;

const registry = data<CountryEntry[]>('countries.json') ?? [];
/** Below this a cart repeats itself too soon to be worth a country. */
const MIN_CATALOG = 30;

const wholeCents = (n: number) => Math.abs(Math.round(n * 100) - n * 100) < 1e-6;

describe('country registry', () => {
  it('has unique two-letter codes and files that exist', () => {
    expect(registry.length).toBeGreaterThan(0);
    expect(new Set(registry.map((c) => c.code)).size).toBe(registry.length);
    for (const c of registry) {
      expect(c.code).toMatch(/^[a-z]{2}$/);
      expect(data(c.file), c.file).toBeDefined();
    }
  });
});

for (const entry of registry) {
  describe(`${entry.code}: ${entry.name}`, () => {
    const country = data<CountryData>(entry.file)!;
    const items = country.items as Item[];

    it('agrees with its registry entry, in a currency and locale Intl knows', () => {
      expect(country.country).toBe(entry.code);
      expect(country.currency).toBe(entry.currency);
      expect(country.locale).toBe(entry.locale);
      expect(Intl.supportedValuesOf('currency')).toContain(country.currency);
      expect(Intl.NumberFormat.supportedLocalesOf([country.locale])).toEqual([country.locale]);
      expect(country.asOf).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
      expect(country.source.length).toBeGreaterThan(0);
    });

    it(`has at least ${MIN_CATALOG} well-formed items with unique ids`, () => {
      expect(items.length).toBeGreaterThanOrEqual(MIN_CATALOG);
      expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
      for (const i of items) {
        const where = `${entry.code}/${i.id}`;
        expect(i.id, where).toMatch(/^[a-z0-9-]+$/);
        expect(i.name.trim(), where).not.toBe('');
        expect(i.unit.trim(), where).not.toBe('');
        expect(CATEGORIES, where).toContain(i.category);
        expect(i.price, where).toBeGreaterThan(0);
        expect(wholeCents(i.price), `${where} price ${i.price}`).toBe(true);
        expect(Number.isInteger(i.maxQty) && i.maxQty >= 1, `${where} maxQty`).toBe(true);
        expect(i.emoji.length, where).toBeGreaterThan(0);
      }
    });

    it('draws every item (an inked emoji is a stopgap, not a finish)', () => {
      for (const i of items) {
        const src = i.photo ?? i.art;
        expect(src, `${entry.code}/${i.id} has no art`).toBeTruthy();
        expect(pictures.has(src!), `${entry.code}/${i.id}: ${src} is missing`).toBe(true);
      }
    });

    it('fills well-formed carts whose possible range holds the real total', () => {
      for (let s = 0; s < 300; s++) {
        const cart = generateCart(items, rngFromSeed(`${entry.code}-${s}`));
        expect(cart.lines.length).toBeGreaterThanOrEqual(MIN_ITEMS);
        expect(cart.lines.length).toBeLessThanOrEqual(MAX_ITEMS);
        const { min, max } = possibleRange(items, cart.lines.length, unitCount(cart.lines));
        expect(cart.total).toBeGreaterThanOrEqual(min);
        expect(cart.total).toBeLessThanOrEqual(max);
      }
    });
  });
}
