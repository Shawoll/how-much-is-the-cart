/**
 * The cart's address. A cart is a country plus a seed: `#c=sk&seed=abc123`.
 * A link with no country is a US cart, which is how every v1 link was written
 * (`#seed=abc123`), so US links keep that shape and old links keep working.
 */
export const DEFAULT_COUNTRY = 'us';

export interface Route {
  country: string;
  seed: string;
}

/** A seed is the leading run of these; like v1, trailing junk a chat app glued on ("abc123.") is dropped. */
const SEED = /^[A-Za-z0-9_-]{1,32}/;
const COUNTRY = /^[a-z]{2}$/;

/** Read the hash; null when it doesn't name a cart. An unknown country code is left for the caller to judge. */
export function parseHash(hash: string): Route | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const seed = SEED.exec(params.get('seed') ?? '')?.[0];
  if (!seed) return null;
  const c = params.get('c')?.toLowerCase();
  return { country: c && COUNTRY.test(c) ? c : DEFAULT_COUNTRY, seed };
}

export function formatHash({ country, seed }: Route): string {
  return country === DEFAULT_COUNTRY ? `#seed=${seed}` : `#c=${country}&seed=${seed}`;
}
