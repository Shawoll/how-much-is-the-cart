import { UI_LOCALE } from './copy';

/** Writing amounts the way the cart's country writes them. */
export interface Money {
  format(n: number): string;
  /** The country's locale, for other numbers on the same receipt (weights). */
  locale: string;
  /** Currency symbol on its own, e.g. "$". */
  symbol: string;
  /** True when the symbol is written before the number. */
  symbolFirst: boolean;
}

export function money(locale: string, currency: string): Money {
  const fmt = new Intl.NumberFormat(locale, { style: 'currency', currency });
  const parts = fmt.formatToParts(1);
  const symIndex = parts.findIndex((p) => p.type === 'currency');
  const intIndex = parts.findIndex((p) => p.type === 'integer');
  return {
    format: (n) => fmt.format(n),
    locale,
    symbol: parts[symIndex]?.value ?? currency,
    symbolFirst: symIndex < intIndex,
  };
}

/**
 * A weight the way the shop writes it, in the country's own digits: under a
 * kilo in grams ("250 g"), otherwise in the unit ("1,5 kg", "3 lb").
 */
export function weight(qty: number, measure: string, locale: string): string {
  if (measure === 'kg' && qty < 1) return `${Math.round(qty * 1000)} g`;
  return `${quantity(qty, locale)} ${measure}`;
}

/** A plain quantity in the country's digits, up to grams: "0,25", "1.5", "3". */
export function quantity(qty: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format(qty);
}

/** "December 4, 2026", in the UI language. */
export const longDate = (date: string): string =>
  new Date(`${date}T00:00:00`).toLocaleDateString(UI_LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });

/** "December 4", in the UI language. */
export const monthDay = (date: string): string =>
  new Date(`${date}T00:00:00`).toLocaleDateString(UI_LOCALE, { day: 'numeric', month: 'long' });

/** A share in words, so in the UI language ("12%"), whatever country the cart is from. */
export function percent(fraction: number, locale = UI_LOCALE): string {
  return new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(fraction);
}
