import type { Cart } from './types';
import { biggestLine, itemCount } from './cart';
import type { Money } from './format';
import { percent, quantity } from './format';
import { TIER_FLOORS, type ScoreResult } from './score';
import { reducedMotion } from './drop';
import { copy } from './copy';
import { dailyDate } from './daily';

export interface ReceiptInput {
  cart: Cart;
  guess: number;
  result: ScoreResult;
  money: Money;
  seed: string;
  /** Played this cart before: graded, but not counted in the stats. */
  replay?: boolean;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** One sentence for screen readers once the receipt is graded. */
export function summary(input: Pick<ReceiptInput, 'cart' | 'guess' | 'result' | 'money'>): string {
  const { cart, guess, result, money } = input;
  return copy.summary(
    money.format(cart.total),
    money.format(guess),
    result.score,
    copy.tiers[result.tier],
    verdict(result, cart.total, guess, money),
    lesson(cart, money),
  );
}

/** How far off, in money first (that's what you'd feel at the till), then as a share. */
export function verdict(result: ScoreResult, total: number, guess: number, money: Money): string {
  const gap = Math.abs(guess - total);
  if (gap < 0.005) return copy.verdict.exact;
  const under = guess < total;
  const off = Math.abs(result.diff);
  if (off < 0.005) return copy.verdict.tiny(money.format(gap), under);
  return copy.verdict.off(money.format(gap), under, percent(off));
}

/** The pen's margin note: which line the money went on. Empty for a one-line cart. */
export function lesson(cart: Cart, money: Money): string {
  const top = biggestLine(cart.lines);
  if (!top || cart.lines.length < 2 || cart.total <= 0) return '';
  return copy.lesson(top.item.name, money.format(top.lineTotal), percent(top.lineTotal / cart.total));
}

const TIER_CLASS: Record<ScoreResult['tier'], string> = {
  Bullseye: 'bullseye',
  Close: 'close',
  Ballpark: 'ballpark',
  'Way off': 'way-off',
};

/** Hand-drawn pen strokes. Each is drawn on with pathLength=1 when the receipt is graded. */
const STROKES = {
  ring: 'M68 8 C 30 4, 6 20, 8 42 C 10 66, 50 76, 84 70 C 112 64, 118 36, 100 20 C 88 10, 64 6, 44 12',
  // Bullseye: the pen goes round twice.
  ringTwice:
    'M68 8 C 30 4, 6 20, 8 42 C 10 66, 50 76, 84 70 C 112 64, 118 36, 100 20 C 86 8, 56 6, 34 12 C 14 20, 10 44, 22 58 C 38 74, 82 72, 104 58',
  underline: 'M2 6 C 30 2, 60 9, 98 4',
};

function stroke(className: string, d: string, viewBox: string, stretch = false): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', viewBox);
  // An underline stretches to the line's width; a ring keeps its shape.
  if (stretch) svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('class', `pen ${className}`);
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', d);
  path.setAttribute('pathLength', '1');
  svg.append(path);
  return svg;
}

/** Build the receipt; returns it plus a function that plays the reveal. */
export function buildReceipt(input: ReceiptInput): { node: HTMLElement; play: () => Promise<void> } {
  const { cart, guess, result, money, seed, replay } = input;
  const paper = el('article', 'receipt');
  paper.setAttribute('aria-label', copy.receipt.label);

  const head = el('header', 'r-head');
  const day = dailyDate(seed);
  head.append(el('p', 'r-store', copy.receipt.store), el('p', 'r-meta', day ? copy.receipt.daily(day) : copy.receipt.cart(seed)));
  // Like a till's reprint: graded, but not counted.
  if (replay) head.append(el('p', 'r-meta', copy.receipt.reprint), el('p', 'r-meta', copy.receipt.reprintNote));
  paper.append(head);

  const top = cart.lines.length > 1 ? biggestLine(cart.lines) : undefined;
  const list = el('ul', 'r-lines');
  for (const line of cart.lines) {
    const li = el('li', 'r-line');
    const name = el('span', 'r-name');
    // A till prints words, not pictures; "each" goes without saying, as on the list.
    const per = /^per\s+(.+)$/.exec(line.item.unit);
    name.append(document.createTextNode(line.item.name));
    if (line.item.unit !== 'each' && !per) name.append(' ', el('span', 'r-unit', line.item.unit));
    li.append(name, el('span', 'r-price', money.format(line.lineTotal)));
    // Like a real till: weighed items always print the weight and rate; packs
    // and pieces print a quantity line only for multiples.
    if (per) {
      const qty = quantity(line.qty, money.locale);
      li.append(el('span', 'r-detail', `${qty} ${per[1]} @ ${money.format(line.item.price)}/${per[1]}`));
    } else if (line.qty > 1) {
      li.append(el('span', 'r-detail', `${line.qty} @ ${money.format(line.item.price)}`));
    }
    // The pen underlines where the money went.
    if (line === top) {
      li.classList.add('is-top');
      li.append(stroke('r-underline', STROKES.underline, '0 0 100 10', true));
    }
    list.append(li);
  }
  paper.append(list);

  const totals = el('dl', 'r-totals');
  const totalValue = el('dd', 'r-total', money.format(0));
  totals.append(
    el('dt', 'r-count', copy.receipt.count(itemCount(cart.lines))),
    el('dd', 'r-count-gap'),
    el('dt', 'r-total-label', copy.receipt.total),
    totalValue,
    el('dt', undefined, copy.receipt.guess),
    el('dd', undefined, money.format(guess)),
  );
  paper.append(totals);

  const tier = TIER_CLASS[result.tier];
  const grade = el('div', `r-grade is-${tier}`);
  const mark = el('div', 'r-mark');
  const ring = el('span', 'r-ring');
  ring.append(el('span', 'r-score', String(result.score)));
  // Way off gets no circle: there's nothing to ring.
  if (result.tier !== 'Way off') {
    ring.append(stroke('r-circle', result.tier === 'Bullseye' ? STROKES.ringTwice : STROKES.ring, '0 0 120 80'));
  }
  mark.append(ring, el('span', 'r-outof', '/100'));
  const words = el('div', 'r-words');
  words.append(el('p', 'r-tier', copy.tiers[result.tier]), el('p', 'r-verdict', verdict(result, cart.total, guess, money)));
  const note = lesson(cart, money);
  if (note) words.append(el('p', 'r-note', note));
  grade.append(mark, words);
  paper.append(grade);

  const foot = el('footer', 'r-foot');
  foot.append(
    el('p', undefined, copy.receipt.rule),
    el('p', undefined, TIER_FLOORS.map(([tier, floor]) => `${copy.tiers[tier]}\u00a0${floor}+`).join(', ')),
    el('p', 'r-thanks', copy.receipt.thanks),
  );
  paper.append(foot);

  const play = async () => {
    totalValue.textContent = money.format(0);
    if (reducedMotion()) {
      totalValue.textContent = money.format(cart.total);
      // No movement, but let the grade fade in so the moment still lands.
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      paper.classList.add('is-graded');
      return;
    }
    paper.classList.add('is-printing');
    // Wait until the total has come out of the slot, so the count is seen.
    await new Promise((r) => setTimeout(r, 800));
    await countUp(totalValue, cart.total, money, 900);
    paper.classList.add('is-graded');
  };
  return { node: paper, play };
}

function countUp(node: HTMLElement, to: number, money: Money, ms: number): Promise<void> {
  return new Promise((resolve) => {
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - t, 3);
      node.textContent = money.format(t === 1 ? to : Math.round(to * eased * 100) / 100);
      if (t < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}
