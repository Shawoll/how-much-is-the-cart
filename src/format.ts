import { UI_LOCALE } from './copy';

export interface Money {
  format(n: number): string;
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
    symbol: parts[symIndex]?.value ?? currency,
    symbolFirst: symIndex < intIndex,
  };
}

/** A share in words, so in the UI language ("12%"), whatever country the cart is from. */
export function percent(fraction: number, locale = UI_LOCALE): string {
  return new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(fraction);
}
