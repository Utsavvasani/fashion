import { NextResponse } from "next/server";
import { desc, sql } from "drizzle-orm";
import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/db";
import { designers, orders, products, profiles } from "@/db/schema";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [productsCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(products);
    const [designersCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(designers);
    const [ordersStats] = await db
      .select({
        count: sql<number>`count(*)::int`,
        revenue: sql<number>`coalesce(sum(${orders.totalInr}), 0)::int`,
      })
      .from(orders);
    const [profilesCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(profiles);

    const recentOrders = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(5);

    return NextResponse.json({
      totalProducts: productsCount?.count ?? 0,
      totalDesigners: designersCount?.count ?? 0,
      totalOrders: ordersStats?.count ?? 0,
      totalRevenueInr: ordersStats?.revenue ?? 0,
      totalProfiles: profilesCount?.count ?? 0,
      recentOrders,
    });
  } catch (error) {
    const err = error as Error & { cause?: { message?: string; code?: string } };
    return NextResponse.json(
      {
        error: err.message || "Failed to load overview",
        cause: err.cause?.message || null,
        code: err.cause?.code || null,
      },
      { status: 500 }
    );
  }
}
