import { describe, expect, it } from 'vitest';
import { generateCart } from '../src/cart';
import { rngFromSeed } from '../src/rng';
import type { Item } from '../src/types';
import us from '../public/data/us.json';

/**
 * A cart is a shareable fact: these seeds were recorded from v1 and must keep
 * producing the same items and quantities, so links sent before now still open
 * the same cart. Prices may be refreshed (totals can move); the cart may not.
 * If this fails, a change reshuffled every shared US link.
 */
const GOLDEN: Record<string, [string, number][]> = {
  abc123: [
    ['eggs-dozen', 2], ['bacon', 1], ['potatoes', 1], ['cheddar', 2], ['sugar', 1], ['pretzels', 1], ['bagels', 1],
    ['batteries', 1], ['wine', 1], ['sparkling', 1], ['orange-juice', 1], ['candy', 1], ['toilet-paper', 1], ['honey', 1],
  ],
  'share-me': [
    ['chicken-breast', 1], ['batteries', 1], ['yogurt', 2], ['hot-dogs', 1], ['beer', 1], ['pretzels', 1],
    ['strawberries', 1], ['lettuce', 1], ['croissants', 1],
  ],
  q7k2mp: [
    ['cheddar', 1], ['baguette', 1], ['popcorn', 1], ['tomatoes', 2], ['paper-towels', 1], ['grapes', 1], ['wine', 1],
    ['muffins', 1], ['pretzels', 1], ['butter', 1], ['honey', 1], ['deli-turkey', 1], ['coffee', 1], ['eggs-dozen', 1],
  ],
  zzz999: [['baguette', 1], ['coffee', 1], ['tomatoes', 1], ['milk-gal', 1], ['sponges', 1], ['water', 1], ['maple-syrup', 1]],
  'd-2026-12-03': [
    ['salmon', 1], ['orange-juice', 1], ['sugar', 1], ['croissants', 1], ['candy', 2], ['steak', 1], ['chips', 1],
    ['laundry', 1], ['onions', 1], ['milk-gal', 1],
  ],
  x: [
    ['cream-cheese', 1], ['oranges', 1], ['shrimp', 1], ['water', 1], ['batteries', 1], ['bagels', 1], ['pasta-sauce', 1],
    ['pretzels', 1], ['pie', 1], ['sugar', 1],
  ],
};

describe('shared US links keep their cart', () => {
  for (const [seed, lines] of Object.entries(GOLDEN)) {
    it(`#seed=${seed}`, () => {
      const cart = generateCart(us.items as Item[], rngFromSeed(seed));
      expect(cart.lines.map((l) => [l.item.id, l.qty])).toEqual(lines);
    });
  }
});
