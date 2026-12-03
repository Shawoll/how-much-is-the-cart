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
  maxQty: number;
}

export interface CountryData {
  country: string;
  currency: string;
  locale: string;
  asOf: string;
  source: string;
  items: Item[];
}

export interface CountryEntry {
  code: string;
  name: string;
  currency: string;
  locale: string;
  file: string;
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
