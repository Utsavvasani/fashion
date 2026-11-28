import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  uuid,
  jsonb,
} from "drizzle-orm/pg-core";

export const designers = pgTable("designers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  specialty: text("specialty").notNull(),
  city: text("city").notNull(),
  featured: boolean("featured").default(false).notNull(),
  accentColor: text("accent_color").default("#b5451b").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  designerId: uuid("designer_id")
    .references(() => designers.id, { onDelete: "cascade" })
    .notNull(),
  category: text("category").notNull(),
  subCategory: text("sub_category").notNull(),
  occasion: text("occasion").notNull(),
  priceInr: integer("price_inr").notNull(),
  originalPriceInr: integer("original_price_inr"),
  sizes: jsonb("sizes").$type<string[]>().default([]).notNull(),
  colors: jsonb("colors").$type<string[]>().default([]).notNull(),
  readyToShip: boolean("ready_to_ship").default(false).notNull(),
  isNew: boolean("is_new").default(false).notNull(),
  isBestseller: boolean("is_bestseller").default(false).notNull(),
  deliveryDays: text("delivery_days").notNull(),
  description: text("description").notNull(),
  fabric: text("fabric").notNull(),
  care: text("care").notNull(),
  palette: jsonb("palette")
    .$type<[string, string, string]>()
    .default(["#6D172B", "#9E2A3B", "#D4AF37"])
    .notNull(),
  patternType: text("pattern_type").default("zari").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const profiles = pgTable("profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  passwordHash: text("password_hash"),
  isVerified: boolean("is_verified").default(false).notNull(),
  isPhoneVerified: boolean("is_phone_verified").default(false).notNull(),
  otpCode: text("otp_code"),
  otpExpiresAt: timestamp("otp_expires_at"),
  preferredSize: text("preferred_size").default("M").notNull(),
  azaCashInr: integer("aza_cash_inr").default(1000).notNull(),
  walletInr: integer("wallet_inr").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export interface OrderAddressSnapshot {
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

export const addresses = pgTable("addresses", {
  id: uuid("id").defaultRandom().primaryKey(),
  profileId: uuid("profile_id")
    .references(() => profiles.id, { onDelete: "cascade" })
    .notNull(),
  label: text("label").notNull(),
  addressType: text("address_type").default("both").notNull(),
  fullName: text("full_name").notNull(),
  phone: text("phone").notNull(),
  line1: text("line1").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  pincode: text("pincode").notNull(),
  isDefault: boolean("is_default").default(false).notNull(),
});

export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  profileId: uuid("profile_id")
    .references(() => profiles.id, { onDelete: "cascade" })
    .notNull(),
  status: text("status").default("In Production").notNull(),
  paymentMethod: text("payment_method").default("razorpay").notNull(),
  paymentStatus: text("payment_status").default("Paid").notNull(),
  razorpayOrderId: text("razorpay_order_id"),
  razorpayPaymentId: text("razorpay_payment_id"),
  itemsCount: integer("items_count").default(1).notNull(),
  title: text("title").notNull(),
  designer: text("designer").notNull(),
  totalInr: integer("total_inr").notNull(),
  shippingAddress: jsonb("shipping_address").$type<OrderAddressSnapshot>(),
  billingAddress: jsonb("billing_address").$type<OrderAddressSnapshot>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
