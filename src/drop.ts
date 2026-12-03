import type { CartLine } from './types';
import type { Rng } from './rng';
import { isWeighed } from './cart';
import { amountLabel } from './list';

/** Item size as a fraction of the stage width. The stage is 4:3, like cart.svg. */
export const ITEM_SIZE = 0.16;
const ASPECT = 4 / 3;

/** Basket interior in stage fractions, traced from cart.svg (viewBox 400×300). */
const BASKET = {
  top: 0.225,
  bottom: 0.69,
  topLeft: 0.16,
  topRight: 0.95,
  bottomLeft: 0.26,
  bottomRight: 0.86,
};

export interface Slot {
  /** Centre, as fractions of stage width and height. */
  x: number;
  y: number;
  rot: number;
}

function basketEdges(y: number): [number, number] {
  const t = Math.min(1, Math.max(0, (y - BASKET.top) / (BASKET.bottom - BASKET.top)));
  return [
    BASKET.topLeft + (BASKET.bottomLeft - BASKET.topLeft) * t,
    BASKET.topRight + (BASKET.bottomRight - BASKET.topRight) * t,
  ];
}

/**
 * Pile slots that fill the basket bottom-up, rows overlapping a little, with
 * jitter so the pile looks tossed in rather than shelved.
 */
export function pileSlots(n: number, rng: Rng): Slot[] {
  const w = ITEM_SIZE;
  const h = ITEM_SIZE * ASPECT;
  const step = w * 0.84;
  const slots: Slot[] = [];
  let row = 0;
  while (slots.length < n) {
    const y = BASKET.bottom - h * 0.5 - row * h * 0.72;
    const [l, r] = basketEdges(y + h * 0.3);
    const left = l + w * 0.42;
    const right = r - w * 0.42;
    const cap = Math.max(1, Math.floor((right - left) / step) + 1);
    const count = Math.min(cap, n - slots.length);
    const span = (count - 1) * step;
    const start = (left + right) / 2 - span / 2;
    // Offset alternate rows so items nestle into the gaps below.
    const shift = row % 2 ? step * 0.25 : -step * 0.1;
    for (let i = 0; i < count; i++) {
      slots.push({
        x: start + i * step + shift + (rng() - 0.5) * w * 0.38,
        y: y + (rng() - 0.5) * h * 0.3,
        rot: (rng() - 0.5) * 34,
      });
    }
    row++;
  }
  return slots;
}

function renderItem(line: CartLine, slot: Slot, base: string, locale: string): HTMLElement {
  const el = document.createElement('div');
  el.className = 'item';
  el.style.left = `${slot.x * 100}%`;
  el.style.top = `${slot.y * 100}%`;
  el.style.setProperty('--rot', `${slot.rot.toFixed(1)}deg`);
  const amount = amountLabel(line, locale);
  const label = amount ? `${line.item.name}, ${amount}` : line.item.name;
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', label);
  el.title = label;

  const body = document.createElement('div');
  body.className = 'item-body';
  const src = line.item.photo ?? line.item.art;
  if (src) {
    const img = document.createElement('img');
    img.src = base + src;
    img.alt = '';
    img.draggable = false;
    body.append(img);
  } else {
    const glyph = document.createElement('span');
    glyph.className = 'glyph';
    glyph.textContent = line.item.emoji;
    body.append(glyph);
  }
  el.append(body);
  return el;
}

/** Drop timing, shared with the shopping list so each line is written as its item lands. */
export const DROP_STAGGER = 150;
export const DROP_DURATION = 720;
/** Milliseconds from the start of the drop until item i touches down. */
export const landingDelay = (i: number): number => Math.round(i * DROP_STAGGER + DROP_DURATION * 0.68);

/**
 * The ×N sticker sits in its own layer above the cart, so the basket rails
 * never cover it, and is slapped on as its item lands.
 */
function renderSticker(line: CartLine, slot: Slot, i: number): HTMLElement {
  const sticker = document.createElement('span');
  sticker.className = 'qty';
  sticker.textContent = `×${line.qty}`;
  sticker.style.left = `${(slot.x + ITEM_SIZE * 0.42) * 100}%`;
  sticker.style.top = `${(slot.y + ITEM_SIZE * ASPECT * 0.4) * 100}%`;
  sticker.style.setProperty('--tilt', `${(slot.rot * 0.25).toFixed(1)}deg`);
  sticker.style.setProperty('--d', `${landingDelay(i)}ms`);
  return sticker;
}

export const reducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Drop every line into the pile, one after another. Resolves once the last
 * item has landed. With reduced motion, items are placed at once.
 */
export async function dropItems(
  pile: HTMLElement,
  stickers: HTMLElement,
  lines: CartLine[],
  rng: Rng,
  base: string,
  locale: string,
): Promise<void> {
  pile.replaceChildren();
  const slots = pileSlots(lines.length, rng);
  const els = lines.map((line, i) => renderItem(line, slots[i], base, locale));
  pile.append(...els);
  // A ×N sticker counts packs and pieces; a weighed line is one bag off the counter.
  stickers.replaceChildren(
    ...lines.flatMap((line, i) => (!isWeighed(line.item) && line.qty > 1 ? [renderSticker(line, slots[i], i)] : [])),
  );
  if (reducedMotion()) return;

  const stagger = DROP_STAGGER;
  const duration = DROP_DURATION;
  const animations = els.map((el, i) => {
    const body = el.firstElementChild as HTMLElement;
    const rect = el.getBoundingClientRect();
    const fall = rect.bottom + 60;
    const spin = (rng() - 0.5) * 120;
    return body.animate(
      [
        { transform: `translateY(${-fall}px) rotate(${spin}deg)`, easing: 'cubic-bezier(.5,0,.9,.6)' },
        { transform: 'translateY(0) rotate(0deg)', offset: 0.68, easing: 'cubic-bezier(.2,.6,.4,1)' },
        { transform: 'translateY(-7%) rotate(-3deg)', offset: 0.82, easing: 'cubic-bezier(.6,0,.8,.4)' },
        { transform: 'translateY(0) rotate(0deg)' },
      ],
      { duration, delay: i * stagger, fill: 'backwards' },
    );
  });
  await Promise.all(animations.map((a) => a.finished.catch(() => undefined)));
}
