import { describe, expect, it } from 'vitest';
import { lesson, summary, verdict } from '../src/receipt';
import { money } from '../src/format';
import { scoreGuess } from '../src/score';
import type { Cart, CartLine } from '../src/types';

const usd = money('en-US', 'USD');
const line = (name: string, price: number, qty = 1): CartLine => ({
  item: { id: name, name, unit: 'each', price, emoji: '🛒', category: 'pantry', maxQty: 4 },
  qty,
  lineTotal: Math.round(price * qty * 100) / 100,
});
const cart: Cart = { lines: [line('Milk', 4), line('Ribeye steak', 15), line('Lemons', 0.5, 4)], total: 21 };

describe('verdict', () => {
  it('gives the gap in money, then as a share', () => {
    expect(verdict(scoreGuess(16.8, 21), 21, 16.8, usd, 'en-US')).toBe('$4.20 under, 20% off.');
    expect(verdict(scoreGuess(25.2, 21), 21, 25.2, usd, 'en-US')).toBe('$4.20 over, 20% off.');
  });

  it('says so when it is exact or within half a percent', () => {
    expect(verdict(scoreGuess(21, 21), 21, 21, usd, 'en-US')).toBe('Right on the money.');
    expect(verdict(scoreGuess(20.95, 21), 21, 20.95, usd, 'en-US')).toBe('Just $0.05 under.');
  });
});

describe('lesson', () => {
  it('names the line the money went on', () => {
    expect(lesson(cart, usd, 'en-US')).toBe('Ribeye steak took the biggest bite: $15.00, 71% of the cart.');
  });

  it('has nothing to say about a one-line cart', () => {
    expect(lesson({ lines: [line('Milk', 4)], total: 4 }, usd, 'en-US')).toBe('');
  });
});

describe('summary', () => {
  it('reads the result in one go', () => {
    expect(summary({ cart, guess: 16.8, result: scoreGuess(16.8, 21), money: usd, locale: 'en-US' })).toBe(
      'Total $21.00. You guessed $16.80. 60 out of 100, Ballpark. $4.20 under, 20% off. Ribeye steak took the biggest bite: $15.00, 71% of the cart.',
    );
  });
});
