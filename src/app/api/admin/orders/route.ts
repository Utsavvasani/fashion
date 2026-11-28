import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/db";
import { orders, profiles } from "@/db/schema";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        status: orders.status,
        paymentMethod: orders.paymentMethod,
        paymentStatus: orders.paymentStatus,
        razorpayPaymentId: orders.razorpayPaymentId,
        itemsCount: orders.itemsCount,
        title: orders.title,
        designer: orders.designer,
        totalInr: orders.totalInr,
        shippingAddress: orders.shippingAddress,
        billingAddress: orders.billingAddress,
        createdAt: orders.createdAt,
        customerName: profiles.name,
        customerEmail: profiles.email,
      })
      .from(orders)
      .leftJoin(profiles, eq(orders.profileId, profiles.id))
      .orderBy(desc(orders.createdAt));

    return NextResponse.json({ orders: rows });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load orders";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
