import type { Cart } from './types';
import type { Money } from './format';
import { percent } from './format';
import type { ScoreResult } from './score';
import { reducedMotion } from './drop';

export interface ReceiptInput {
  cart: Cart;
  guess: number;
  result: ScoreResult;
  money: Money;
  locale: string;
  seed: string;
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
  return `Total ${money.format(cart.total)}. You guessed ${money.format(guess)}. ${result.score} out of 100, ${result.tier}. ${verdict(result, locale)}`;
}

export function verdict(result: ScoreResult, locale: string): string {
  const off = Math.abs(result.diff);
  if (off < 0.005) return 'Right on the money.';
  return `You were ${percent(off, locale)} ${result.diff < 0 ? 'under' : 'over'}.`;
}

/** Build the receipt; returns it plus a function that plays the reveal. */
export function buildReceipt(input: ReceiptInput): { node: HTMLElement; play: () => Promise<void> } {
  const { cart, guess, result, money, locale, seed } = input;
  const paper = el('article', 'receipt');
  paper.setAttribute('aria-label', 'Receipt');

  const head = el('header', 'r-head');
  head.append(el('p', 'r-store', 'The Cart Market'), el('p', 'r-meta', `Cart ${seed}`));
  paper.append(head);

  const list = el('ul', 'r-lines');
  for (const line of cart.lines) {
    const li = el('li', 'r-line');
    const name = el('span', 'r-name');
    name.append(
      el('span', 'r-emoji', line.item.emoji),
      document.createTextNode(` ${line.item.name} `),
      el('span', 'r-unit', line.item.unit),
    );
    li.append(name, el('span', 'r-price', money.format(line.lineTotal)));
    // Like a real till: the quantity line only prints for multiples.
    if (line.qty > 1) li.append(el('span', 'r-detail', `${line.qty} @ ${money.format(line.item.price)}`));
    list.append(li);
  }
  paper.append(list);

  const count = cart.lines.reduce((s, l) => s + l.qty, 0);
  const totals = el('dl', 'r-totals');
  const totalValue = el('dd', 'r-total', money.format(0));
  totals.append(
    el('dt', 'r-count', `${count} items`),
    el('dd', 'r-count-gap'),
    el('dt', 'r-total-label', 'Total'),
    totalValue,
    el('dt', undefined, 'Your guess'),
    el('dd', undefined, money.format(guess)),
  );
  paper.append(totals);

  const grade = el('div', 'r-grade');
  const mark = el('div', 'r-mark');
  mark.append(el('span', 'r-score', String(result.score)), el('span', 'r-outof', '/100'));
  const ns = 'http://www.w3.org/2000/svg';
  const circle = document.createElementNS(ns, 'svg');
  circle.setAttribute('viewBox', '0 0 120 80');
  circle.setAttribute('class', 'r-circle');
  circle.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M68 8 C 30 4, 6 20, 8 42 C 10 66, 50 76, 84 70 C 112 64, 118 36, 100 20 C 88 10, 64 6, 44 12');
  path.setAttribute('pathLength', '1');
  circle.append(path);
  mark.append(circle);
  grade.append(mark, el('p', 'r-tier', result.tier), el('p', 'r-verdict', verdict(result, locale)));
  paper.append(grade);

  const play = async () => {
    if (reducedMotion()) {
      totalValue.textContent = money.format(cart.total);
      paper.classList.add('is-graded');
      return;
    }
    paper.classList.add('is-printing');
    await new Promise((r) => setTimeout(r, 450));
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
