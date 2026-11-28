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

export type TopSegmentKey =
  | "women"
  | "men"
  | "kids"
  | "jewellery"
  | "accessories"
  | "editorials"
  | "whats-next";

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
  palette: [string, string, string];
  patternType: "zari" | "floral" | "drape" | "geometric" | "bridal" | "minimal";
}

export interface CartItem {
  product: Product;
  size: string;
  quantity: number;
  customNote?: string;
}

export interface MegaMenuCard {
  designer: string;
  href: string;
  palette: [string, string, string];
  patternType: Product["patternType"];
}

export interface NavItem {
  label: string;
  href: string;
  highlight?: boolean;
  subLinks?: {
    title: string;
    items: { label: string; href: string }[];
  }[];
  cards?: MegaMenuCard[];
}

export interface OrderAddressSnapshot {
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

export interface UserAddress {
  id: string;
  label: string;
  addressType: "shipping" | "billing" | "both";
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export interface UserOrder {
  id: string;
  date: string;
  status: "Delivered" | "In Production" | "Dispatched" | "Cancelled";
  paymentStatus?: string;
  razorpayPaymentId?: string | null;
  itemsCount: number;
  title: string;
  designer: string;
  totalInr: number;
  shippingAddress?: OrderAddressSnapshot | null;
  billingAddress?: OrderAddressSnapshot | null;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  isVerified: boolean;
  isPhoneVerified: boolean;
  preferredSize: string;
  azaCashInr: number;
  walletInr: number;
  addresses: UserAddress[];
  orders: UserOrder[];
}
