import type { CountryData, CountryEntry } from './types';
import type { Route } from './route';

/** Fetch JSON or throw, so a 404 page never passes for a price list. */
async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return (await res.json()) as T;
}

export function loadRegistry(base: string): Promise<CountryEntry[]> {
  return getJson<CountryEntry[]>(`${base}data/countries.json`);
}

const loaded = new Map<string, Promise<CountryData>>();

/** A country's price list, fetched once per visit. A failed fetch is forgotten so it can be retried. */
export function loadCountry(base: string, entry: CountryEntry): Promise<CountryData> {
  let data = loaded.get(entry.code);
  if (!data) {
    data = getJson<CountryData>(`${base}data/${entry.file}`);
    data.catch(() => loaded.delete(entry.code));
    loaded.set(entry.code, data);
  }
  return data;
}

export interface CountryHints {
  /** The cart in the link, if any. A link always says which country (no `c=` means the US). */
  route: Route | null;
  /** The country picked last time, in this browser. */
  saved: string | null;
  /** The browser's languages, e.g. navigator.languages: ["sk-SK", "en"]. */
  languages: readonly string[];
}

/**
 * Which country's shop to open: the one the link names, else the one picked
 * last time, else the first of the browser's languages that has a shop here
 * (by region, "en-SK" → Slovakia, then by language, "cs" → Czechia), else the
 * first in the registry. Nothing leaves the browser to decide this.
 */
export function pickCountry(registry: CountryEntry[], hints: CountryHints): CountryEntry {
  const byCode = (code: string | null | undefined) => registry.find((c) => c.code === code);
  const fromLink = byCode(hints.route?.country);
  if (fromLink) return fromLink;
  const saved = byCode(hints.saved);
  if (saved) return saved;
  for (const tag of hints.languages) {
    const [language, ...rest] = tag.toLowerCase().split('-');
    const region = rest.find((part) => /^[a-z]{2}$/.test(part));
    const match = byCode(region) ?? registry.find((c) => c.locale.toLowerCase().split('-')[0] === language);
    if (match) return match;
  }
  return registry[0];
}
