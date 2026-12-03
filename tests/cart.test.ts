import { describe, expect, it } from 'vitest';
import { biggestLine, generateCart, itemCount, MAX_ITEMS, MIN_ITEMS, possibleRange, roundCents, unitCount } from '../src/cart';
import { rngFromSeed } from '../src/rng';
import type { Category, Item } from '../src/types';
import us from '../public/data/us.json';

const catalog = us.items as Item[];

function fakeItems(n: number): Item[] {
  const cats: Category[] = ['dairy', 'bakery', 'produce', 'meat', 'pantry', 'snacks', 'drinks', 'household'];
  return Array.from({ length: n }, (_, i) => ({
    id: `i${i}`,
    name: `Item ${i}`,
    unit: 'each',
    price: 0.99 + i,
    emoji: '🛒',
    category: cats[i % cats.length],
    maxQty: (i % 3) + 1,
  }));
}

describe('generateCart', () => {
  it('is reproducible from the same seed', () => {
    const a = generateCart(catalog, rngFromSeed('share-me'));
    const b = generateCart(catalog, rngFromSeed('share-me'));
    expect(a).toEqual(b);
  });

  it('respects item count, distinctness and maxQty across many seeds', () => {
    for (let s = 0; s < 500; s++) {
      const cart = generateCart(catalog, rngFromSeed(`seed-${s}`));
      expect(cart.lines.length).toBeGreaterThanOrEqual(MIN_ITEMS);
      expect(cart.lines.length).toBeLessThanOrEqual(MAX_ITEMS);
      const ids = cart.lines.map((l) => l.item.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const l of cart.lines) {
        expect(l.qty).toBeGreaterThanOrEqual(1);
        expect(l.qty).toBeLessThanOrEqual(l.item.maxQty);
      }
    }
  });

  it('totals match the sum of the lines, to the cent', () => {
    for (let s = 0; s < 200; s++) {
      const cart = generateCart(catalog, rngFromSeed(`t-${s}`));
      for (const l of cart.lines) expect(l.lineTotal).toBe(roundCents(l.item.price * l.qty));
      const sum = roundCents(cart.lines.reduce((acc, l) => acc + l.lineTotal, 0));
      expect(cart.total).toBe(sum);
    }
  });

  it('never picks more items than exist', () => {
    const cart = generateCart(fakeItems(4), rngFromSeed('tiny'));
    expect(cart.lines.length).toBe(4);
  });

  it('handles an empty catalog', () => {
    expect(generateCart([], rngFromSeed('x'))).toEqual({ lines: [], total: 0 });
  });
});

describe('us catalog', () => {
  it('has 60–80 well-formed items with unique ids', () => {
    expect(catalog.length).toBeGreaterThanOrEqual(60);
    expect(catalog.length).toBeLessThanOrEqual(80);
    expect(new Set(catalog.map((i) => i.id)).size).toBe(catalog.length);
    for (const i of catalog) {
      expect(i.price).toBeGreaterThan(0);
      expect(Math.abs(Math.round(i.price * 100) - i.price * 100)).toBeLessThan(1e-6);
      expect(i.maxQty).toBeGreaterThanOrEqual(1);
      expect(i.emoji.length).toBeGreaterThan(0);
    }
  });
});

describe('possibleRange', () => {
  it('always contains the real total', () => {
    for (let s = 0; s < 500; s++) {
      const cart = generateCart(catalog, rngFromSeed(`range-${s}`));
      const { min, max } = possibleRange(catalog, cart.lines.length, unitCount(cart.lines));
      expect(cart.total).toBeGreaterThanOrEqual(min);
      expect(cart.total).toBeLessThanOrEqual(max);
    }
  });

  it('counts distinct items from each end, extra units at the extreme price', () => {
    // Prices 0.99, 1.99, 2.99, 3.99: two items, four units.
    expect(possibleRange(fakeItems(4), 2, 4)).toEqual({ min: 4.96, max: 14.96 });
  });

  it('is tighter than cheapest-times-units for a real cart', () => {
    const prices = catalog.map((i) => i.price);
    const { min } = possibleRange(catalog, 12, 12);
    expect(min).toBeGreaterThan(Math.min(...prices) * 12);
  });

  it('copes with more items than the list has', () => {
    expect(possibleRange(fakeItems(2), 5, 5)).toEqual({ min: 5.95, max: 8.95 });
  });
});

describe('counting', () => {
  const l = (unit: string, qty: number, lineTotal: number) => ({ item: { ...fakeItems(1)[0], unit }, qty, lineTotal });
  it('counts a weighed item once and packs by quantity', () => {
    const lines = [l('per lb', 3, 2), l('each', 4, 3), l('1 lb', 2, 5)];
    expect(itemCount(lines)).toBe(7);
    expect(unitCount(lines)).toBe(9);
    expect(biggestLine(lines)).toBe(lines[2]);
  });
});
