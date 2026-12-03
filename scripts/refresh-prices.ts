/**
 * Refresh the official prices in public/data/*.json from their sources.
 *
 *   npm run prices                    # every country, write the files
 *   npm run prices -- --dry-run       # say what would change, write nothing
 *   npm run prices -- sk cz           # only these countries
 *   npm run prices -- --report=out.md # also write the change table as Markdown
 *
 * Only items with a `ref` are touched, and only their prices; the item list is
 * never changed, so every shared cart stays the same cart. If any source can't
 * be read, or its series disagree on the month, nothing is written.
 *
 * Runs on Node 24+ as plain TypeScript (types are stripped, not checked here;
 * the parsing and pricing it uses are type-checked and tested under tests/).
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseBls, parseJsonStat, parseStatdataCsv, type SeriesTable } from './prices/parse.ts';
import { refreshSource, report, type SourceRefresh } from './prices/refresh.ts';
import type { CountryData, CountryEntry } from '../src/types.ts';

const DATA = join(import.meta.dirname, '..', 'public', 'data');
/** A plain client name: the sources ask for nothing else, and nothing personal is sent. */
const HEADERS = { 'User-Agent': 'how-much-is-the-cart price refresh (static open-source game)' };

async function get(url: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(url, { ...init, headers: { ...HEADERS, ...init?.headers } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res;
}

/** How to read each source, by the `id` the country files give it. */
const SOURCES: Record<string, (codes: string[]) => Promise<SeriesTable>> = {
  /** US Bureau of Labor Statistics, Average Price Data. v1 needs no key (25 series a query). */
  async bls(codes) {
    const res = await get('https://api.bls.gov/publicAPI/v1/timeseries/data/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seriesid: codes }),
    });
    return parseBls(await res.json());
  },

  /** ŠÚ SR STATdata cube sp1828ms: a zip of CSVs. */
  async statdata() {
    const res = await get('https://statdata.statistics.sk/public/api/dc/opendata/cube/dataset/sp1828ms/download?lang=EN&type=CSV');
    const dir = mkdtempSync(join(tmpdir(), 'statdata-'));
    try {
      const zip = join(dir, 'sp1828ms.zip');
      writeFileSync(zip, Buffer.from(await res.arrayBuffer()));
      const csv = execFileSync('unzip', ['-p', zip, 'sp1828ms_CSV_EN.csv'], { maxBuffer: 64 * 1024 * 1024 });
      return parseStatdataCsv(csv.toString('utf8'));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  },

  /** ČSÚ DataStat table CEN0101NT01 (scanner data), as JSON-stat. */
  async datastat() {
    const res = await get('https://data.csu.gov.cz/api/dotaz/v1/data/vybery/CEN0101NT01');
    return parseJsonStat(await res.json(), 'CENREP4', 'CasM');
  },
};

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const reportFile = args.find((a) => a.startsWith('--report='))?.slice('--report='.length);
  const only = args.filter((a) => !a.startsWith('--'));

  const registry = JSON.parse(readFileSync(join(DATA, 'countries.json'), 'utf8')) as CountryEntry[];
  const results: SourceRefresh[] = [];
  const updated: { file: string; data: CountryData }[] = [];

  for (const entry of registry) {
    if (only.length && !only.includes(entry.code)) continue;
    const file = join(DATA, entry.file);
    const data = JSON.parse(readFileSync(file, 'utf8')) as CountryData;
    const sourceIds = [...new Set(data.items.flatMap((i) => (i.ref ? [i.ref.src] : [])))];
    for (const id of sourceIds) {
      const read = SOURCES[id];
      if (!read) throw new Error(`${entry.code}: don't know how to read source "${id}"`);
      const codes = [...new Set(data.items.filter((i) => i.ref?.src === id).map((i) => i.ref!.code))];
      console.error(`${entry.code}: reading ${id} (${codes.length} series)…`);
      results.push(refreshSource(data, id, await read(codes)));
    }
    if (sourceIds.length) updated.push({ file, data });
  }

  const md = report(results);
  console.log(md);
  if (reportFile) writeFileSync(reportFile, md);
  if (dryRun) {
    console.error('Dry run: nothing written.');
    return;
  }
  for (const { file, data } of updated) writeFileSync(file, `${JSON.stringify(data, null, 1)}\n`);
  console.error(`Wrote ${updated.length} file(s).`);
}

main().catch((err: unknown) => {
  console.error(`Price refresh failed, nothing written: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
