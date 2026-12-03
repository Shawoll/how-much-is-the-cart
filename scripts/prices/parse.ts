/**
 * Readers for the official price tables. Each turns a download into the same
 * shape: series code → month ("YYYY-MM") → value. Values stay the decimal
 * strings the source wrote, so no float creeps in before a price is worked out.
 */
export type SeriesTable = Map<string, Map<string, string>>;

function put(table: SeriesTable, code: string, month: string, value: string): void {
  let series = table.get(code);
  if (!series) table.set(code, (series = new Map()));
  series.set(month, value);
}

/** A value the source actually published: a plain decimal. Placeholders ("." for a month not out yet, "", "x") are skipped. */
const DECIMAL = /^\d+(\.\d+)?$/;

/** Minimal CSV (RFC 4180): commas, double-quoted fields, "" for a quote inside one. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        quoted = false;
      } else {
        field += c;
      }
    } else if (c === '"') {
      quoted = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += c;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((f) => f !== ''));
}

/**
 * ŠÚ SR STATdata cube CSV (e.g. sp1828ms_CSV_EN.csv): one row per product and
 * month, with `e_coicop_code`, `e_year_code`, `e_month_code` ("10.") and `value`.
 */
export function parseStatdataCsv(text: string): SeriesTable {
  const [header, ...rows] = parseCsv(text.replace(/^﻿/, ''));
  const col = (name: string) => {
    const i = header.indexOf(name);
    if (i < 0) throw new Error(`STATdata CSV: no "${name}" column`);
    return i;
  };
  const [code, year, month, value] = ['e_coicop_code', 'e_year_code', 'e_month_code', 'value'].map(col);
  const table: SeriesTable = new Map();
  for (const r of rows) {
    const v = r[value]?.trim();
    if (!v || !DECIMAL.test(v)) continue;
    const m = Number.parseInt(r[month], 10);
    if (!(m >= 1 && m <= 12)) continue;
    put(table, r[code], `${r[year]}-${String(m).padStart(2, '0')}`, v);
  }
  return table;
}

interface JsonStatDimension {
  category: { index: string[] | Record<string, number> };
}
interface JsonStat {
  id: string[];
  size: number[];
  dimension: Record<string, JsonStatDimension>;
  value: (number | null)[] | Record<string, number | null>;
}

/**
 * JSON-stat 2.0 (ČSÚ DataStat): read the series along `seriesDim` and months
 * along `timeDim` ("2026-10" ids). Every other dimension must be a single
 * category (one indicator, one territory).
 */
export function parseJsonStat(json: unknown, seriesDim: string, timeDim: string): SeriesTable {
  const doc = json as JsonStat;
  if (!Array.isArray(doc?.id) || !Array.isArray(doc.size)) throw new Error('JSON-stat: no id/size');
  const ids = doc.id.map((dim) => {
    const index = doc.dimension[dim]?.category?.index;
    if (!index) throw new Error(`JSON-stat: no categories for ${dim}`);
    return Array.isArray(index) ? index : Object.keys(index).sort((a, b) => index[a] - index[b]);
  });
  doc.id.forEach((dim, d) => {
    if (dim !== seriesDim && dim !== timeDim && doc.size[d] !== 1) throw new Error(`JSON-stat: ${dim} has ${doc.size[d]} categories`);
  });
  const sAt = doc.id.indexOf(seriesDim);
  const tAt = doc.id.indexOf(timeDim);
  if (sAt < 0 || tAt < 0) throw new Error(`JSON-stat: missing ${seriesDim} or ${timeDim}`);

  // Row-major: the last dimension varies fastest.
  const strides = doc.size.map((_, d) => doc.size.slice(d + 1).reduce((a, b) => a * b, 1));
  const table: SeriesTable = new Map();
  ids[sAt].forEach((code, s) => {
    ids[tAt].forEach((month, t) => {
      const at = s * strides[sAt] + t * strides[tAt];
      const v = Array.isArray(doc.value) ? doc.value[at] : doc.value[String(at)];
      if (typeof v === 'number' && Number.isFinite(v) && /^\d{4}-\d{2}$/.test(month)) put(table, code, month, String(v));
    });
  });
  return table;
}

interface BlsResponse {
  status: string;
  message?: string[];
  Results?: { series: { seriesID: string; data: { year: string; period: string; value: string }[] }[] };
}

/** BLS public API (v1 or v2) timeseries response. Monthly periods only ("M10"); "M13" (annual) is skipped. */
export function parseBls(json: unknown): SeriesTable {
  const doc = json as BlsResponse;
  if (doc?.status !== 'REQUEST_SUCCEEDED' || !doc.Results) {
    throw new Error(`BLS: ${doc?.status ?? 'no status'} ${(doc?.message ?? []).join(' ')}`.trim());
  }
  const table: SeriesTable = new Map();
  for (const s of doc.Results.series) {
    for (const d of s.data) {
      const m = /^M(0[1-9]|1[0-2])$/.exec(d.period);
      if (m && DECIMAL.test(d.value)) put(table, s.seriesID, `${d.year}-${m[1]}`, d.value);
    }
  }
  return table;
}
