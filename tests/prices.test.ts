import { describe, expect, it } from 'vitest';
import { parseBls, parseCsv, parseJsonStat, parseStatdataCsv, type SeriesTable } from '../scripts/prices/parse.ts';
import { packPrice, refreshSource, report } from '../scripts/prices/refresh.ts';
import type { CountryData, Item } from '../src/types';

describe('parseCsv', () => {
  it('reads quoted fields, doubled quotes and both line endings', () => {
    expect(parseCsv('a,"b, c","say ""hi"""\r\n1,2,3\n')).toEqual([
      ['a', 'b, c', 'say "hi"'],
      ['1', '2', '3'],
    ]);
  });
});

describe('parseStatdataCsv', () => {
  const csv = [
    'e_coicop_code,e_coicop,e_unit_code,e_unit,e_year_code,e_year,e_month_code,e_month,e_indic_code,e_indic,value',
    'CP_1,"0111 Rice, shelled",UNIT_EUR_KG,Eur / kg,2026,2026,9.,9.,U,Avg,1.52',
    'CP_1,"0111 Rice, shelled",UNIT_EUR_KG,Eur / kg,2026,2026,10.,10.,U,Avg,1.56',
    'CP_1,"0111 Rice, shelled",UNIT_EUR_KG,Eur / kg,2026,2026,11.,11.,U,Avg,.',
  ].join('\n');

  it('keys values by code and ISO month, skipping months not out yet', () => {
    const table = parseStatdataCsv(csv);
    expect([...table.get('CP_1')!]).toEqual([
      ['2026-09', '1.52'],
      ['2026-10', '1.56'],
    ]);
  });
});

describe('parseJsonStat', () => {
  // The shape ČSÚ DataStat returns: indicator × territory × product × month, last varying fastest.
  const doc = {
    id: ['IndicatorType', 'Uz0', 'CENREP4', 'CasM'],
    size: [1, 1, 2, 2],
    dimension: {
      IndicatorType: { category: { index: { '6137': 0 } } },
      Uz0: { category: { index: { CZ: 0 } } },
      CENREP4: { category: { index: { '01111001': 0, '01152001': 1 } } },
      CasM: { category: { index: { '2026-09': 0, '2026-10': 1 } } },
    },
    value: [35.9, 36.13, 138.1, null],
  };

  it('walks the cube in row-major order and drops empty cells', () => {
    const table = parseJsonStat(doc, 'CENREP4', 'CasM');
    expect([...table.get('01111001')!]).toEqual([
      ['2026-09', '35.9'],
      ['2026-10', '36.13'],
    ]);
    expect([...table.get('01152001')!]).toEqual([['2026-09', '138.1']]);
  });

  it('refuses a cube with a second territory it would silently mix in', () => {
    const two = { ...doc, size: [1, 2, 2, 2], dimension: { ...doc.dimension, Uz0: { category: { index: { CZ: 0, PHA: 1 } } } } };
    expect(() => parseJsonStat(two, 'CENREP4', 'CasM')).toThrow(/Uz0/);
  });
});

describe('parseBls', () => {
  it('keeps monthly periods and skips the annual average', () => {
    const table = parseBls({
      status: 'REQUEST_SUCCEEDED',
      Results: {
        series: [
          {
            seriesID: 'APU0000708111',
            data: [
              { year: '2026', period: 'M10', value: '2.320' },
              { year: '2025', period: 'M13', value: '3.100' },
            ],
          },
        ],
      },
    });
    expect([...table.get('APU0000708111')!]).toEqual([['2026-10', '2.320']]);
  });

  it('says why when the request was refused', () => {
    expect(() => parseBls({ status: 'REQUEST_NOT_PROCESSED', message: ['Daily threshold reached'] })).toThrow(/threshold/);
  });
});

describe('packPrice', () => {
  it('rounds half up from the published decimals, not from a float', () => {
    expect(packPrice('6.755')).toBe(6.76); // 6.755 * 100 is 675.4999… as a float
    expect(packPrice('4.101')).toBe(4.1);
    expect(packPrice('2.320')).toBe(2.32);
  });

  it('scales a per-kilo or per-litre price to the pack', () => {
    expect(packPrice('136.36', 0.25)).toBe(34.09); // butter, 250 g
    expect(packPrice('331.73', 0.12)).toBe(39.81); // Hermelín, 120 g
    expect(packPrice('120.5', 0.25)).toBe(30.13); // cream, 250 ml: 30.125 rounds up
    expect(packPrice('0.33', 1.5)).toBe(0.5); // water, 1.5 l: 0.495 rounds up
    expect(packPrice('52.87', 2.5)).toBe(132.18); // coffee, 250 g from a 100 g price
  });
});

describe('refreshSource', () => {
  const item = (id: string, code: string | null, price: number, factor?: number): Item => ({
    id,
    name: id,
    unit: '1 kg',
    price,
    emoji: '🛒',
    category: 'pantry',
    maxQty: 1,
    ...(code ? { ref: { src: 'stat', code, ...(factor ? { factor } : {}) } } : {}),
  });
  const country = (): CountryData => ({
    country: 'xx',
    currency: 'EUR',
    locale: 'sk-SK',
    sources: [
      { id: 'stat', label: 'Stats office', asOf: '2026-09' },
      { id: 'shelf', label: 'Shelf prices', asOf: '2026-08' },
    ],
    items: [item('rice', 'R', 1.52), item('butter', 'B', 1.6, 0.25), item('hand-priced', null, 3.99)],
  });
  const table = (rows: Record<string, Record<string, string>>): SeriesTable =>
    new Map(Object.entries(rows).map(([code, months]) => [code, new Map(Object.entries(months))]));

  it('moves every price to the newest month all its series share, and nothing else', () => {
    const data = country();
    const result = refreshSource(data, 'stat', table({ R: { '2026-09': '1.52', '2026-10': '1.56', '2026-11': '1.6' }, B: { '2026-10': '6.6' } }));
    expect(result.toMonth).toBe('2026-10');
    expect(data.sources[0].asOf).toBe('2026-10');
    expect(data.items.map((i) => i.price)).toEqual([1.56, 1.65, 3.99]);
    expect(data.sources[1].asOf).toBe('2026-08');
    expect(result.changes).toEqual([
      { id: 'rice', name: 'rice', from: 1.52, to: 1.56 },
      { id: 'butter', name: 'butter', from: 1.6, to: 1.65 },
    ]);
    expect(report([result])).toContain('| rice | 1.52 | 1.56 | +2.6% |');
  });

  it('refuses, changing nothing, when a series is missing', () => {
    const data = country();
    expect(() => refreshSource(data, 'stat', table({ R: { '2026-10': '1.56' } }))).toThrow(/butter \(B\)/);
    expect(data.items[0].price).toBe(1.52);
  });

  it('refuses to go back to an older month', () => {
    const data = country();
    expect(() => refreshSource(data, 'stat', table({ R: { '2026-08': '1.5' }, B: { '2026-08': '6' } }))).toThrow(/older/);
    expect(data.sources[0].asOf).toBe('2026-09');
  });
});
