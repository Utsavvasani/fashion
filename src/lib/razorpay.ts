import crypto from "crypto";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { designers, products } from "@/db/schema";
import { PRODUCTS } from "@/services/catalog";

export interface CheckoutItemInput {
  slug: string;
  quantity: number;
}

export async function resolveServerCartSummary(items: CheckoutItemInput[]) {
  if (!Array.isArray(items) || items.length === 0) {
    return { totalInr: 0, totalCount: 0, firstTitle: "", firstDesigner: "" };
  }

  const slugs = items.map((i) => String(i.slug || "")).filter(Boolean);
  const dbRows =
    slugs.length > 0
      ? await db
          .select({
            slug: products.slug,
            title: products.title,
            priceInr: products.priceInr,
            designerName: designers.name,
          })
          .from(products)
          .leftJoin(designers, eq(products.designerId, designers.id))
          .where(inArray(products.slug, slugs))
      : [];

  const priceMap = new Map<
    string,
    { priceInr: number; title: string; designer: string }
  >();

  for (const row of dbRows) {
    priceMap.set(row.slug, {
      priceInr: row.priceInr,
      title: row.title,
      designer: row.designerName || "Aza Atelier",
    });
  }

  // Fallback for any item not yet seeded
  for (const p of PRODUCTS) {
    if (!priceMap.has(p.slug)) {
      priceMap.set(p.slug, {
        priceInr: p.priceInr,
        title: p.title,
        designer: p.designer,
      });
    }
  }

  let totalInr = 0;
  let totalCount = 0;
  let firstTitle = "";
  let firstDesigner = "";

  for (const item of items) {
    const qty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
    const info = priceMap.get(String(item.slug || ""));
    if (!info) continue;

    if (!firstTitle) {
      firstTitle = info.title;
      firstDesigner = info.designer;
    }
    totalInr += info.priceInr * qty;
    totalCount += qty;
  }

  return { totalInr, totalCount, firstTitle, firstDesigner };
}

export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const sigBuf = Buffer.from(razorpaySignature, "utf8");

  if (expectedBuf.length !== sigBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, sigBuf);
}
