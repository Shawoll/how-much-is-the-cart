import { describe, expect, it } from 'vitest';
import { biggestLine, generateCart, itemCount, lineTotal, MAX_ITEMS, MIN_ITEMS, possibleRange, roundCents, shapeOf, type LineShape } from '../src/cart';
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

function weighed(id: string, price: number, weights: number[]): Item {
  return { id, name: id, unit: 'per kg', price, emoji: '🧀', category: 'dairy', maxQty: 1, weights };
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

const counted = (...qtys: number[]): LineShape[] => qtys.map((qty) => ({ qty, weighed: false }));

describe('possibleRange', () => {
  it('always contains the real total', () => {
    for (let s = 0; s < 500; s++) {
      const cart = generateCart(catalog, rngFromSeed(`range-${s}`));
      const { min, max } = possibleRange(catalog, shapeOf(cart.lines));
      expect(cart.total).toBeGreaterThanOrEqual(min);
      expect(cart.total).toBeLessThanOrEqual(max);
    }
  });

  it('counts distinct items from each end, extra units at the extreme price', () => {
    // Prices 0.99, 1.99, 2.99, 3.99: two items, four units.
    expect(possibleRange(fakeItems(4), counted(2, 2))).toEqual({ min: 4.96, max: 14.96 });
    expect(possibleRange(fakeItems(4), counted(1, 3))).toEqual({ min: 4.96, max: 14.96 });
  });

  it('is tighter than cheapest-times-units for a real cart', () => {
    const prices = catalog.map((i) => i.price);
    const { min } = possibleRange(catalog, counted(...Array(12).fill(1)));
    expect(min).toBeGreaterThan(Math.min(...prices) * 12);
  });

  it('copes with more items than the list has', () => {
    expect(possibleRange(fakeItems(2), counted(1, 1, 1, 1, 1))).toEqual({ min: 5.95, max: 8.95 });
  });

  it('prices each weighed line at the cheapest and dearest rate per kilo', () => {
    const items = [...fakeItems(2), weighed('edam', 7.54, [0.25]), weighed('ham', 12, [0.25])];
    // One counted line (0.99 to 1.99) and 250 g off the counter (1.89 to 3.00).
    expect(possibleRange(items, [{ qty: 1, weighed: false }, { qty: 0.25, weighed: true }])).toEqual({ min: 2.88, max: 4.99 });
  });

  it('holds the real total for carts with weighed goods', () => {
    const items = [...fakeItems(12), weighed('edam', 7.54, [0.2, 0.25, 0.5]), weighed('ham', 12.99, [0.1, 0.3]), weighed('apples', 1.37, [1, 1.5, 2])];
    for (let s = 0; s < 500; s++) {
      const cart = generateCart(items, rngFromSeed(`w-${s}`));
      const { min, max } = possibleRange(items, shapeOf(cart.lines));
      expect(cart.total).toBeGreaterThanOrEqual(min);
      expect(cart.total).toBeLessThanOrEqual(max);
    }
  });
});

describe('weighed goods', () => {
  it('rounds a line the way a deli scale does, in cents and grams', () => {
    // 7.54 × 0.25 = 1.885: a float makes it 1.88, the scale says 1.89.
    expect(lineTotal(weighed('edam', 7.54, [0.25]), 0.25)).toBe(1.89);
    expect(lineTotal(weighed('apples', 1.37, [1.5]), 1.5)).toBe(2.06);
  });

  it('takes one of the listed weights', () => {
    const edam = weighed('edam', 7.54, [0.2, 0.25, 0.5]);
    const items = [...fakeItems(10), edam];
    let seen = 0;
    for (let s = 0; s < 300; s++) {
      for (const l of generateCart(items, rngFromSeed(`e-${s}`)).lines) {
        if (l.item !== edam) continue;
        seen++;
        expect(edam.weights).toContain(l.qty);
        expect(l.lineTotal).toBe(lineTotal(edam, l.qty));
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
});

describe('counting', () => {
  const l = (unit: string, qty: number, lineTotal: number) => ({ item: { ...fakeItems(1)[0], unit }, qty, lineTotal });
  it('counts a weighed item once and packs by quantity', () => {
    const lines = [l('per lb', 3, 2), l('each', 4, 3), l('1 lb', 2, 5)];
    expect(itemCount(lines)).toBe(7);
    expect(biggestLine(lines)).toBe(lines[2]);
  });
});
