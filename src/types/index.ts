export type ID = string;

export type CurrencyCode = "INR" | "USD" | "GBP" | "AED";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rate: number; // Relative to INR
  label: string;
}

export type CategorySlug =
  | "women"
  | "men"
  | "wedding"
  | "jewellery"
  | "accessories"
  | "kids"
  | "new-in"
  | "sale";

export interface Designer {
  id: string;
  name: string;
  slug: string;
  specialty: string;
  city: string;
  featured?: boolean;
  accentColor: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  designer: string;
  designerSlug: string;
  category: CategorySlug;
  subCategory: string;
  occasion: string;
  priceInr: number;
  originalPriceInr?: number;
  sizes: string[];
  colors: string[];
  readyToShip: boolean;
  isNew?: boolean;
  isBestseller?: boolean;
  deliveryDays: string;
  description: string;
  fabric: string;
  care: string;
  palette: [string, string, string]; // Editorial visual palette for high-fashion lookbook cards
  patternType: "zari" | "floral" | "drape" | "geometric" | "bridal" | "minimal";
}

export interface CartItem {
  product: Product;
  size: string;
  quantity: number;
  customNote?: string;
}

export interface NavItem {
  label: string;
  href: string;
  highlight?: boolean;
  subLinks?: {
    title: string;
    items: { label: string; href: string }[];
  }[];
}
