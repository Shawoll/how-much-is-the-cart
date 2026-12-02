import type { Cart, CartLine, Category, Item } from './types';
import { randInt, type Rng } from './rng';

export const MIN_ITEMS = 6;
export const MAX_ITEMS = 14;

export function roundCents(n: number): number {
  return Math.round(n * 100) / 100;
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

    // Most items come singly; extra units get rarer.
    const max = Math.max(1, item.maxQty);
    let qty = 1;
    while (qty < max && rng() < 0.35) qty++;

    lines.push({ item, qty, lineTotal: roundCents(item.price * qty) });
  }

  const total = roundCents(lines.reduce((s, l) => s + l.lineTotal, 0));
  return { lines, total };
}
