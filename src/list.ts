import type { CartLine } from './types';
import { weight } from './format';

/**
 * How much of an item is in the cart, the way you'd jot it on a list:
 * "per lb" and "per kg" items become a weight ("3 lb", "250 g", "1,5 kg"),
 * "each" items a count ("×4"), packs keep their size and add a count when
 * there's more than one ("24 pk ×2"). Numbers are written the country's way.
 */
export function amountLabel(line: CartLine, locale = 'en-US'): string {
  const { unit } = line.item;
  const { qty } = line;
  const per = /^per\s+(.+)$/.exec(unit);
  if (per) return weight(qty, per[1], locale);
  if (unit === 'each') return qty > 1 ? `×${qty}` : '';
  return qty > 1 ? `${unit} ×${qty}` : unit;
}

/**
 * Write the cart onto the pad as a shopping list. When `delayFor` is given,
 * line i is written in after `delayFor(i)` ms, as its item lands.
 */
export function renderList(
  list: HTMLElement,
  lines: CartLine[],
  locale: string,
  delayFor?: (i: number) => number,
): void {
  list.replaceChildren(
    ...lines.map((line, i) => {
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.className = 'l-name';
      name.textContent = line.item.name;
      li.append(name);
      const amount = amountLabel(line, locale);
      if (amount) {
        const a = document.createElement('span');
        a.className = 'l-amount';
        a.textContent = amount;
        li.append(' ', a);
      }
      if (delayFor) li.style.setProperty('--d', `${delayFor(i)}ms`);
      return li;
    }),
  );
}
