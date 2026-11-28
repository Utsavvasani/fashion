import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/db";
import { addresses, designers, orders, products, profiles } from "@/db/schema";
import { DESIGNERS, PRODUCTS } from "@/services/catalog";

export async function POST() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 1. Upsert Designers
    const slugToId = new Map<string, string>();
    const existingDesigners = await db.select().from(designers);
    for (const d of existingDesigners) {
      slugToId.set(d.slug, d.id);
    }

    for (const d of DESIGNERS) {
      if (!slugToId.has(d.slug)) {
        const [inserted] = await db
          .insert(designers)
          .values({
            name: d.name,
            slug: d.slug,
            specialty: d.specialty,
            city: d.city,
            featured: Boolean(d.featured),
            accentColor: d.accentColor,
          })
          .returning();
        slugToId.set(d.slug, inserted.id);
      }
    }

    // 2. Insert Products if not already present
    const existingProducts = await db.select({ slug: products.slug }).from(products);
    const existingSlugs = new Set(existingProducts.map((p) => p.slug));

    let productsAdded = 0;
    for (const p of PRODUCTS) {
      if (!existingSlugs.has(p.slug)) {
        const designerId = slugToId.get(p.designerSlug);
        if (!designerId) continue;
        await db.insert(products).values({
          slug: p.slug,
          title: p.title,
          designerId,
          category: p.category,
          subCategory: p.subCategory,
          occasion: p.occasion,
          priceInr: p.priceInr,
          originalPriceInr: p.originalPriceInr ?? null,
          sizes: p.sizes,
          colors: p.colors,
          readyToShip: p.readyToShip,
          isNew: Boolean(p.isNew),
          isBestseller: Boolean(p.isBestseller),
          deliveryDays: p.deliveryDays,
          description: p.description,
          fabric: p.fabric,
          care: p.care,
          palette: p.palette,
          patternType: p.patternType,
        });
        productsAdded++;
      }
    }

    // 3. Seed sample customer profile + address + orders if profiles empty
    const existingProfiles = await db.select().from(profiles);
    if (existingProfiles.length === 0) {
      const [profile] = await db
        .insert(profiles)
        .values({
          name: "Aarohi Mehta",
          email: "aarohi.mehta@example.com",
          phone: "+91 98200 11223",
          preferredSize: "M",
          azaCashInr: 2500,
          walletInr: 5000,
        })
        .returning();

      await db.insert(addresses).values({
        profileId: profile.id,
        label: "Home",
        fullName: "Aarohi Mehta",
        phone: "+91 98200 11223",
        line1: "402 Sea Breeze Apartments, Worli Sea Face",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400018",
        isDefault: true,
      });

      await db.insert(orders).values([
        {
          orderNumber: "AZA-98421",
          profileId: profile.id,
          status: "Delivered",
          itemsCount: 1,
          title: "Ivory & Champagne Pre-Draped Concept Saree",
          designer: "Tarun Tahiliani",
          totalInr: 138000,
        },
        {
          orderNumber: "AZA-99104",
          profileId: profile.id,
          status: "In Production",
          itemsCount: 1,
          title: "Crimson Velvet & Antique Zardozi Bridal Lehenga Set",
          designer: "Seema Gujral",
          totalInr: 245000,
        },
      ]);
    }

    return NextResponse.json({
      status: "ok",
      designersCount: slugToId.size,
      productsAdded,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Seed failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
