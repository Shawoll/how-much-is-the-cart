import type { Cart } from './types';
import { biggestLine, itemCount } from './cart';
import type { Money } from './format';
import { percent } from './format';
import { TIER_FLOORS, type ScoreResult } from './score';
import { reducedMotion } from './drop';

export interface ReceiptInput {
  cart: Cart;
  guess: number;
  result: ScoreResult;
  money: Money;
  locale: string;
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
export function summary(input: Pick<ReceiptInput, 'cart' | 'guess' | 'result' | 'money' | 'locale'>): string {
  const { cart, guess, result, money, locale } = input;
  return `Total ${money.format(cart.total)}. You guessed ${money.format(guess)}. ${result.score} out of 100, ${result.tier}. ${verdict(result, cart.total, guess, money, locale)} ${lesson(cart, money, locale)}`.trim();
}

/** How far off, in money first (that's what you'd feel at the till), then as a share. */
export function verdict(result: ScoreResult, total: number, guess: number, money: Money, locale: string): string {
  const gap = Math.abs(guess - total);
  if (gap < 0.005) return 'Right on the money.';
  const side = guess < total ? 'under' : 'over';
  const off = Math.abs(result.diff);
  if (off < 0.005) return `Just ${money.format(gap)} ${side}.`;
  return `${money.format(gap)} ${side}, ${percent(off, locale)} off.`;
}

/** The pen's margin note: which line the money went on. Empty for a one-line cart. */
export function lesson(cart: Cart, money: Money, locale: string): string {
  const top = biggestLine(cart.lines);
  if (!top || cart.lines.length < 2 || cart.total <= 0) return '';
  const share = percent(top.lineTotal / cart.total, locale);
  return `${top.item.name} took the biggest bite: ${money.format(top.lineTotal)}, ${share} of the cart.`;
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
  const { cart, guess, result, money, locale, seed, replay } = input;
  const paper = el('article', 'receipt');
  paper.setAttribute('aria-label', 'Receipt');

  const head = el('header', 'r-head');
  head.append(el('p', 'r-store', 'The Cart Market'), el('p', 'r-meta', `Cart ${seed}`));
  // Like a till's reprint: graded, but not counted.
  if (replay) head.append(el('p', 'r-meta', '** Reprint **'), el('p', 'r-meta', 'Played before, not counted'));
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
      li.append(el('span', 'r-detail', `${line.qty} ${per[1]} @ ${money.format(line.item.price)}/${per[1]}`));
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
    el('dt', 'r-count', countLabel(itemCount(cart.lines))),
    el('dd', 'r-count-gap'),
    el('dt', 'r-total-label', 'Total'),
    totalValue,
    el('dt', undefined, 'Your guess'),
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
  words.append(el('p', 'r-tier', result.tier), el('p', 'r-verdict', verdict(result, cart.total, guess, money, locale)));
  const note = lesson(cart, money, locale);
  if (note) words.append(el('p', 'r-note', note));
  grade.append(mark, words);
  paper.append(grade);

  const foot = el('footer', 'r-foot');
  foot.append(
    el('p', undefined, 'Score: 100 if exact, 0 at 50% off.'),
    el('p', undefined, TIER_FLOORS.map(([name, floor]) => `${name}\u00a0${floor}+`).join(', ')),
    el('p', 'r-thanks', 'Thank you for shopping'),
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

function countLabel(n: number): string {
  return n === 1 ? '1 item' : `${n} items`;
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
