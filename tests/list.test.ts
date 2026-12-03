import { describe, expect, it } from 'vitest';
import { amountLabel } from '../src/list';
import type { CartLine, Item } from '../src/types';

const item = (unit: string): Item => ({
  id: 'x',
  name: 'X',
  unit,
  price: 1,
  emoji: '🛒',
  category: 'pantry',
  maxQty: 4,
});
const line = (unit: string, qty: number): CartLine => ({ item: item(unit), qty, lineTotal: qty });

describe('amountLabel', () => {
  it('turns per-weight items into a weight', () => {
    expect(amountLabel(line('per lb', 3))).toBe('3 lb');
    expect(amountLabel(line('per lb', 1))).toBe('1 lb');
  });

  it('counts "each" items only when there is more than one', () => {
    expect(amountLabel(line('each', 1))).toBe('');
    expect(amountLabel(line('each', 4))).toBe('×4');
  });

  it('writes weighed goods in grams under a kilo, in the country\'s digits', () => {
    expect(amountLabel(line('per kg', 0.25), 'sk-SK')).toBe('250 g');
    expect(amountLabel(line('per kg', 1.5), 'sk-SK')).toBe('1,5 kg');
    expect(amountLabel(line('per kg', 2), 'cs-CZ')).toBe('2 kg');
    expect(amountLabel(line('per kg', 1.5), 'en-US')).toBe('1.5 kg');
  });

  it('keeps pack sizes and adds a count for multiples', () => {
    expect(amountLabel(line('24 pk', 1))).toBe('24 pk');
    expect(amountLabel(line('1 lb', 3))).toBe('1 lb ×3');
  });
});
