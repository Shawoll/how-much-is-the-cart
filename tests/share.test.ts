import { describe, expect, it } from 'vitest';
import { shareText } from '../src/share';
import { scoreGuess } from '../src/score';

describe('shareText', () => {
  it('names the daily cart by its day, with the score and which way the guess missed', () => {
    expect(shareText({ seed: 'd-2026-12-04', country: 'Slovakia', result: scoreGuess(42.4, 40) })).toBe(
      'How much is the cart? Daily cart, December 4, 2026, Slovakia.\n88/100, Close. Guessed 6% high.',
    );
  });

  it('names any other cart by its id', () => {
    expect(shareText({ seed: 'abc123', country: 'Czechia', result: scoreGuess(300, 400) })).toBe(
      'How much is the cart? Cart abc123, Czechia.\n50/100, Ballpark. Guessed 25% low.',
    );
  });

  it('says so when the guess was exact', () => {
    expect(shareText({ seed: 'abc123', country: 'United States', result: scoreGuess(84.24, 84.24) })).toContain(
      '100/100, Bullseye. Right on the money.',
    );
  });

  it('never gives the total or the gap in money away', () => {
    const text = shareText({ seed: 'abc123', country: 'Slovakia', result: scoreGuess(25.5, 30.53) });
    expect(text).not.toMatch(/30[.,]53|25[.,]5|5[.,]03|€|\$/);
  });
});
