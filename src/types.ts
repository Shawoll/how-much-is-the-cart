export const CATEGORIES = ['dairy', 'bakery', 'produce', 'meat', 'pantry', 'snacks', 'drinks', 'household'] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Item {
  id: string;
  name: string;
  /** Pack size as printed on the shelf tag, e.g. "1 gal" or "per lb". */
  unit: string;
  price: number;
  emoji: string;
  /** Optional hand-drawn SVG, relative to the site base. Falls back to the emoji. */
  art?: string;
  /** Optional real product photo, relative to the site base. Takes priority over art. */
  photo?: string;
  category: Category;
  /** Most packs or pieces a cart takes. Unused for weighed goods, which take one of `weights`. */
  maxQty: number;
  /**
   * Weighed goods ("per kg"): the weights a shopper might ask for at the
   * counter, in the unit's measure (0.25 = 250 g). A cart takes one of them.
   * Without it, a "per" item comes in whole units, as v1's "per lb" items do.
   */
  weights?: number[];
  /** Where the price comes from, so it can be refreshed from that source. */
  ref?: PriceRef;
  /** The source's own name for it ("Bryndza", "Chléb konzumní kmínový"), kept for a localized list. */
  localName?: string;
}

export interface PriceRef {
  /** The `id` of one of the country's `sources`. */
  src: string;
  /** The series code in that source, e.g. "CP_0114100001" or "APU0000708111". */
  code: string;
  /**
   * Pack price = the source's unit price × factor, e.g. 0.25 for a 250 g pack
   * of something the source prices per kg. Default 1.
   */
  factor?: number;
}

/** A source the prices come from, as the footer credits it. */
export interface Source {
  id: string;
  /** Its name, as the footer prints it: "BLS Average Price Data". */
  label: string;
  url?: string;
  /** Licence to credit, e.g. "CC BY 4.0". */
  license?: string;
  /** The month the prices are for, "YYYY-MM". */
  asOf: string;
  /** Which items, when there's more than one source: "eggs, milk, white bread and ground beef", "the rest". */
  covers?: string;
  /** One more sentence the footer owes the reader, e.g. how per-kg prices became pack prices. */
  note?: string;
}

export interface CountryData {
  country: string;
  currency: string;
  locale: string;
  sources: Source[];
  items: Item[];
}

export interface CountryEntry {
  code: string;
  name: string;
  currency: string;
  locale: string;
  file: string;
  /** Its flag, drawn like the items, beside its name in the picker: "art/flags/sk.svg". */
  flag: string;
}

export interface CartLine {
  item: Item;
  qty: number;
  /** price × qty, rounded to cents. */
  lineTotal: number;
}

export interface Cart {
  lines: CartLine[];
  total: number;
}
