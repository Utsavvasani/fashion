import { config } from "dotenv";
config({ path: ".env.local" });

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import { DESIGNERS, PRODUCTS } from "../services/catalog";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set in .env.local");
  }

  const client = postgres(url, { prepare: false });
  const db = drizzle(client, { schema });

  console.log("Seeding designers...");
  const slugToId = new Map<string, string>();
  const existingDesigners = await db.select().from(schema.designers);
  for (const d of existingDesigners) {
    slugToId.set(d.slug, d.id);
  }

  for (const d of DESIGNERS) {
    if (!slugToId.has(d.slug)) {
      const [inserted] = await db
        .insert(schema.designers)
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
  console.log(`Designers ready: ${slugToId.size}`);

  console.log("Seeding products...");
  const existingProducts = await db
    .select({ slug: schema.products.slug })
    .from(schema.products);
  const existingSlugs = new Set(existingProducts.map((p) => p.slug));

  let addedProducts = 0;
  for (const p of PRODUCTS) {
    if (!existingSlugs.has(p.slug)) {
      const designerId = slugToId.get(p.designerSlug);
      if (!designerId) continue;

      await db.insert(schema.products).values({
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
      addedProducts++;
    }
  }
  console.log(`Products added: ${addedProducts}`);

  console.log("Seeding sample customer profile, addresses, and orders...");
  const existingProfiles = await db.select().from(schema.profiles);
  if (existingProfiles.length === 0) {
    const [profile] = await db
      .insert(schema.profiles)
      .values({
        name: "Aarohi Mehta",
        email: "aarohi.mehta@example.com",
        phone: "+91 98200 11223",
        isVerified: true,
        isPhoneVerified: true,
        preferredSize: "M",
        azaCashInr: 2500,
        walletInr: 5000,
      })
      .returning();

    const sampleAddress = {
      fullName: "Aarohi Mehta",
      phone: "+91 98200 11223",
      line1: "402 Sea Breeze Apartments, Worli Sea Face",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400018",
    };

    await db.insert(schema.addresses).values({
      profileId: profile.id,
      label: "Home",
      addressType: "both",
      ...sampleAddress,
      isDefault: true,
    });

    await db.insert(schema.orders).values([
      {
        orderNumber: "AZA-98421",
        profileId: profile.id,
        status: "Delivered",
        itemsCount: 1,
        title: "Ivory & Champagne Pre-Draped Concept Saree",
        designer: "Tarun Tahiliani",
        totalInr: 138000,
        shippingAddress: sampleAddress,
        billingAddress: sampleAddress,
      },
      {
        orderNumber: "AZA-99104",
        profileId: profile.id,
        status: "In Production",
        itemsCount: 1,
        title: "Crimson Velvet & Antique Zardozi Bridal Lehenga Set",
        designer: "Seema Gujral",
        totalInr: 245000,
        shippingAddress: sampleAddress,
        billingAddress: sampleAddress,
      },
    ]);
    console.log("Sample customer, address, and orders seeded.");
  }

  await client.end();
  console.log("Done seeding Supabase!");
}

main().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
