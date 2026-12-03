import type { CountryData } from '../../src/types.ts';
import type { SeriesTable } from './parse.ts';

/**
 * A shelf price from an official value: the value × the pack factor, rounded
 * half up to the cent. Worked from the decimal string, so 6.755 is 6.76, not
 * the 6.75 a float would give.
 */
export function packPrice(value: string, factor = 1): number {
  const [whole, frac = ''] = value.split('.');
  // Thousandths of a unit, exactly: "6.755" → 6755.
  const milli = Number(whole) * 1000 + Number((frac + '000').slice(0, 3));
  // A fourth decimal or more only nudges the rounding; it never decides it.
  const extra = Number(`0.${frac.slice(3) || '0'}`);
  const cents = Number((((milli + extra) * factor) / 10).toFixed(6));
  return Math.round(cents) / 100;
}

export interface PriceChange {
  id: string;
  name: string;
  from: number;
  to: number;
}

export interface SourceRefresh {
  country: string;
  source: string;
  label: string;
  fromMonth: string;
  toMonth: string;
  changes: PriceChange[];
}

/**
 * Bring one source's prices in a country's list up to the newest month that
 * every one of its series has published. Changes `data` in place and says what
 * moved. Never adds or removes items, so every shared cart stays the same cart.
 *
 * Throws, changing nothing, if a series is missing, if the series share no
 * month, or if the newest shared month is older than the list already is.
 */
export function refreshSource(data: CountryData, sourceId: string, table: SeriesTable): SourceRefresh {
  const source = data.sources.find((s) => s.id === sourceId);
  if (!source) throw new Error(`${data.country}: no source "${sourceId}"`);
  const items = data.items.filter((i) => i.ref?.src === sourceId);
  if (items.length === 0) throw new Error(`${data.country}/${sourceId}: no items point at this source`);

  const missing = items.filter((i) => !table.get(i.ref!.code)?.size).map((i) => `${i.id} (${i.ref!.code})`);
  if (missing.length) throw new Error(`${data.country}/${sourceId}: no data for ${missing.join(', ')}`);

  // The newest month all of them have: one "as of" month has to be true for every price it covers.
  const months = items.map((i) => new Set(table.get(i.ref!.code)!.keys()));
  const shared = [...months[0]].filter((m) => months.every((set) => set.has(m))).sort();
  const month = shared.at(-1);
  if (!month) throw new Error(`${data.country}/${sourceId}: the series share no month`);
  if (month < source.asOf) {
    throw new Error(`${data.country}/${sourceId}: newest shared month ${month} is older than the list's ${source.asOf}`);
  }

  const changes: PriceChange[] = [];
  for (const item of items) {
    const price = packPrice(table.get(item.ref!.code)!.get(month)!, item.ref!.factor ?? 1);
    if (!(price > 0)) throw new Error(`${data.country}/${item.id}: works out at ${price}`);
    if (price !== item.price) changes.push({ id: item.id, name: item.name, from: item.price, to: price });
    item.price = price;
  }
  const fromMonth = source.asOf;
  source.asOf = month;
  return { country: data.country, source: sourceId, label: source.label, fromMonth, toMonth: month, changes };
}

/** The refresh as a Markdown report, for a terminal or a pull request. */
export function report(results: SourceRefresh[]): string {
  const lines: string[] = [];
  for (const r of results) {
    const month = r.fromMonth === r.toMonth ? r.toMonth : `${r.fromMonth} → ${r.toMonth}`;
    lines.push(`### ${r.country.toUpperCase()}: ${r.label} (${month})`, '');
    if (r.changes.length === 0) {
      lines.push('No price changed.', '');
      continue;
    }
    lines.push('| Item | Was | Now | Change |', '|---|---:|---:|---:|');
    for (const c of r.changes) {
      const pct = c.from > 0 ? `${c.to > c.from ? '+' : ''}${(((c.to - c.from) / c.from) * 100).toFixed(1)}%` : 'new';
      lines.push(`| ${c.name} | ${c.from.toFixed(2)} | ${c.to.toFixed(2)} | ${pct} |`);
    }
    lines.push('');
  }
  return lines.join('\n');
}
