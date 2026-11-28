import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/db";
import { designers, products } from "@/db/schema";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await db
      .select({
        id: products.id,
        slug: products.slug,
        title: products.title,
        designerId: products.designerId,
        designerName: designers.name,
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
        createdAt: products.createdAt,
      })
      .from(products)
      .leftJoin(designers, eq(products.designerId, designers.id))
      .orderBy(desc(products.createdAt));

    return NextResponse.json({ products: rows });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load products";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const designerId = String(body.designerId || "").trim();
    const category = String(body.category || "women").trim();
    const subCategory = String(body.subCategory || "Lehengas").trim();
    const occasion = String(body.occasion || "Bridal").trim();
    const priceInr = Number(body.priceInr) || 0;

    if (!title || !designerId || priceInr <= 0) {
      return NextResponse.json(
        { error: "Title, Designer, and valid Price are required" },
        { status: 400 }
      );
    }

    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const palette: [string, string, string] =
      Array.isArray(body.palette) && body.palette.length === 3
        ? [String(body.palette[0]), String(body.palette[1]), String(body.palette[2])]
        : ["#6D172B", "#9E2A3B", "#D4AF37"];

    const [created] = await db
      .insert(products)
      .values({
        slug,
        title,
        designerId,
        category,
        subCategory,
        occasion,
        priceInr,
        originalPriceInr: body.originalPriceInr ? Number(body.originalPriceInr) : null,
        sizes:
          Array.isArray(body.sizes) && body.sizes.length > 0
            ? body.sizes
            : ["XS", "S", "M", "L", "XL"],
        colors:
          Array.isArray(body.colors) && body.colors.length > 0
            ? body.colors
            : ["Ivory", "Gold"],
        readyToShip: Boolean(body.readyToShip),
        isNew: body.isNew !== undefined ? Boolean(body.isNew) : true,
        isBestseller: Boolean(body.isBestseller),
        deliveryDays: String(body.deliveryDays || "3–5 Business Days"),
        description: String(
          body.description || "Handcrafted luxury couture piece from our curated atelier."
        ),
        fabric: String(body.fabric || "Pure Silk & Organza"),
        care: String(body.care || "Dry Clean Only"),
        palette,
        patternType: String(body.patternType || "zari"),
      })
      .returning();

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
