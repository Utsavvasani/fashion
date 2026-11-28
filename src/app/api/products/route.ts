import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { designers, products } from "@/db/schema";
import { PRODUCTS } from "@/services/catalog";
import { CategorySlug, Product } from "@/types";

export async function GET() {
  try {
    const rows = await db
      .select({
        id: products.id,
        slug: products.slug,
        title: products.title,
        designerName: designers.name,
        designerSlug: designers.slug,
        category: products.category,
        subCategory: products.subCategory,
        occasion: products.occasion,
        priceInr: products.priceInr,
        originalPriceInr: products.originalPriceInr,
        sizes: products.sizes,
        colors: products.colors,
        readyToShip: products.readyToShip,
        isNew: products.isNew,
        isBestseller: products.isBestseller,
        deliveryDays: products.deliveryDays,
        description: products.description,
        fabric: products.fabric,
        care: products.care,
        palette: products.palette,
        patternType: products.patternType,
      })
      .from(products)
      .leftJoin(designers, eq(products.designerId, designers.id))
      .orderBy(desc(products.createdAt));

    if (rows.length === 0) {
      return NextResponse.json({ products: PRODUCTS, source: "fallback" });
    }

    const mapped: Product[] = rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      designer: r.designerName || "Aza Atelier",
      designerSlug: r.designerSlug || "aza-atelier",
      category: r.category as CategorySlug,
      subCategory: r.subCategory,
      occasion: r.occasion,
      priceInr: r.priceInr,
      originalPriceInr: r.originalPriceInr ?? undefined,
      sizes: r.sizes,
      colors: r.colors,
      readyToShip: r.readyToShip,
      isNew: r.isNew,
      isBestseller: r.isBestseller,
      deliveryDays: r.deliveryDays,
      description: r.description,
      fabric: r.fabric,
      care: r.care,
      palette: r.palette,
      patternType: r.patternType as Product["patternType"],
    }));

    return NextResponse.json({ products: mapped, source: "supabase" });
  } catch {
    return NextResponse.json({ products: PRODUCTS, source: "fallback" });
  }
}
