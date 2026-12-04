import { describe, expect, it } from 'vitest';
import { generateCart, MAX_ITEMS, MIN_ITEMS, possibleRange, shapeOf } from '../src/cart';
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
/**
 * A cart picks a category before an item, so a category with one or two items
 * would put them in most carts. Any category a country has needs at least this many.
 */
const MIN_PER_CATEGORY = 3;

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

  it('draws every flag', () => {
    for (const c of registry) expect(pictures.has(c.flag), `${c.code}: ${c.flag} is missing`).toBe(true);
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
    });

    it('credits its sources, each with a month', () => {
      const sources = country.sources;
      expect(sources.length).toBeGreaterThan(0);
      expect(new Set(sources.map((s) => s.id)).size).toBe(sources.length);
      for (const s of sources) {
        expect(s.label.trim(), s.id).not.toBe('');
        expect(s.asOf, s.id).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
        if (s.url) expect(s.url, s.id).toMatch(/^https:\/\//);
        // With more than one source, the footer has to say which items each one covers.
        if (sources.length > 1) expect(s.covers, s.id).toBeTruthy();
      }
    });

    it('ties every refreshable price to a source, and weighs only per-unit goods', () => {
      const ids = new Set(country.sources.map((s) => s.id));
      for (const i of items) {
        const where = `${entry.code}/${i.id}`;
        if (i.ref) {
          expect(ids, `${where} ref.src`).toContain(i.ref.src);
          expect(i.ref.code.trim(), where).not.toBe('');
          if (i.ref.factor !== undefined) expect(i.ref.factor, where).toBeGreaterThan(0);
        }
        if (i.weights) {
          expect(i.unit, where).toMatch(/^per \S+$/);
          expect(i.weights.length, where).toBeGreaterThan(0);
          for (const w of i.weights) expect(w > 0 && Number.isFinite(w), `${where} weight ${w}`).toBe(true);
        }
      }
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

    it(`has at least ${MIN_PER_CATEGORY} items in every category it uses`, () => {
      const counts = new Map<string, number>();
      for (const i of items) counts.set(i.category, (counts.get(i.category) ?? 0) + 1);
      for (const [category, n] of counts) expect(n, `${entry.code}/${category}`).toBeGreaterThanOrEqual(MIN_PER_CATEGORY);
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
        const { min, max } = possibleRange(items, shapeOf(cart.lines));
        expect(cart.total).toBeGreaterThanOrEqual(min);
        expect(cart.total).toBeLessThanOrEqual(max);
      }
    });
  });
}
