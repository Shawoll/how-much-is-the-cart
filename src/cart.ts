import type { Cart, CartLine, Category, Item } from './types';
import { randInt, type Rng } from './rng';

export const MIN_ITEMS = 6;
export const MAX_ITEMS = 14;

export function roundCents(n: number): number {
  return Math.round(n * 100) / 100;
}

/** A weighed good, sold by the kilo (or pound) at the counter. */
export const isWeighed = (item: Item): boolean => !!item.weights?.length;

/**
 * What a line costs. A weighed line is worked in whole cents and grams, like a
 * deli scale, so 0.25 kg at 7.54/kg is 1.89 and not a float's 1.88.
 */
export function lineTotal(item: Item, qty: number): number {
  if (!isWeighed(item)) return roundCents(item.price * qty);
  return Math.round((Math.round(item.price * 100) * Math.round(qty * 1000)) / 1000) / 100;
}

/**
 * Pick 6–14 distinct items. Each pick first chooses a category (weighted
 * towards categories not yet in the cart, so carts feel like a real shop),
 * then an unused item from it.
 */
export function generateCart(items: Item[], rng: Rng): Cart {
  if (items.length === 0) return { lines: [], total: 0 };

  const byCategory = new Map<Category, Item[]>();
  for (const item of items) {
    const list = byCategory.get(item.category) ?? [];
    list.push(item);
    byCategory.set(item.category, list);
  }

  const target = Math.min(randInt(rng, MIN_ITEMS, MAX_ITEMS), items.length);
  const used = new Set<string>();
  const catCount = new Map<Category, number>();
  const lines: CartLine[] = [];

  while (lines.length < target) {
    const open = [...byCategory.entries()].filter(([, list]) =>
      list.some((i) => !used.has(i.id)),
    );
    // Weight: 3 for an unseen category, 1 / (1 + count) otherwise.
    const weights = open.map(([cat]) => {
      const n = catCount.get(cat) ?? 0;
      return n === 0 ? 3 : 1 / (1 + n);
    });
    const sum = weights.reduce((a, b) => a + b, 0);
    let r = rng() * sum;
    let idx = 0;
    while (idx < open.length - 1 && r >= weights[idx]) {
      r -= weights[idx];
      idx++;
    }
    const [cat, list] = open[idx];
    const available = list.filter((i) => !used.has(i.id));
    const item = available[Math.floor(rng() * available.length)];
    used.add(item.id);
    catCount.set(cat, (catCount.get(cat) ?? 0) + 1);

    let qty = 1;
    if (isWeighed(item)) {
      // Weighed goods: one of the weights a shopper asks for at the counter.
      const weights = item.weights!;
      qty = weights[Math.floor(rng() * weights.length)];
    } else {
      // Most items come singly; extra units get rarer.
      const max = Math.max(1, item.maxQty);
      while (qty < max && rng() < 0.35) qty++;
    }

    lines.push({ item, qty, lineTotal: lineTotal(item, qty) });
  }

  const total = roundCents(lines.reduce((s, l) => s + l.lineTotal, 0));
  return { lines, total };
}

/**
 * What the player can see of a line: how much of something, and whether it was
 * weighed. Not which item it is, so a bound built from it can't give the total away.
 */
export interface LineShape {
  qty: number;
  weighed: boolean;
}

export const shapeOf = (lines: CartLine[]): LineShape[] => lines.map((l) => ({ qty: l.qty, weighed: isWeighed(l.item) }));

/**
 * The cheapest and dearest any cart of this shape could be, from the price
 * list alone, so a guess can be questioned without hinting at the real total.
 *
 * Counted lines: a cart never holds the same item twice, so the floor is the
 * k cheapest items, one each, plus every extra unit at the cheapest price; the
 * ceiling is the same from the dear end. Weighed lines: each weight at the
 * cheapest or dearest price per kilo, worked like the scale works it.
 */
export function possibleRange(items: Item[], shape: LineShape[]): { min: number; max: number } {
  const counted = shape.filter((l) => !l.weighed);
  const weighed = shape.filter((l) => l.weighed);
  let min = 0;
  let max = 0;

  const prices = items.filter((i) => !isWeighed(i)).map((i) => i.price).sort((a, b) => a - b);
  if (counted.length > 0 && prices.length > 0) {
    const k = Math.min(counted.length, prices.length);
    const extra = Math.max(0, counted.reduce((n, l) => n + l.qty, 0) - k);
    const sum = (ps: number[]) => ps.reduce((s, p) => s + p, 0);
    min += sum(prices.slice(0, k)) + extra * prices[0];
    max += sum(prices.slice(-k)) + extra * prices[prices.length - 1];
  }

  const byKilo = items.filter(isWeighed).sort((a, b) => a.price - b.price);
  if (weighed.length > 0 && byKilo.length > 0) {
    const [cheapest, dearest] = [byKilo[0], byKilo[byKilo.length - 1]];
    for (const l of weighed) {
      min += lineTotal(cheapest, l.qty);
      max += lineTotal(dearest, l.qty);
    }
  }

  return { min: roundCents(min), max: roundCents(max) };
}

/** Things in the cart as a shopper counts them: 3 lb of bananas is one item, four lemons are four. */
export function itemCount(lines: CartLine[]): number {
  return lines.reduce((n, l) => n + (/^per\s/.test(l.item.unit) ? 1 : l.qty), 0);
}

/** The line that cost the most: where the money went. First one wins a tie. */
export function biggestLine(lines: CartLine[]): CartLine | undefined {
  return lines.reduce<CartLine | undefined>((top, l) => (!top || l.lineTotal > top.lineTotal ? l : top), undefined);
}
