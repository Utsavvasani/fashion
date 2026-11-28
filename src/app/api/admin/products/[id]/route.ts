import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/db";
import { products } from "@/db/schema";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json();

    const updates: Record<string, unknown> = {};
    if (body.title !== undefined) updates.title = String(body.title).trim();
    if (body.designerId !== undefined) updates.designerId = String(body.designerId).trim();
    if (body.category !== undefined) updates.category = String(body.category).trim();
    if (body.subCategory !== undefined) updates.subCategory = String(body.subCategory).trim();
    if (body.occasion !== undefined) updates.occasion = String(body.occasion).trim();
    if (body.priceInr !== undefined) updates.priceInr = Number(body.priceInr);
    if (body.originalPriceInr !== undefined) {
      updates.originalPriceInr = body.originalPriceInr ? Number(body.originalPriceInr) : null;
    }
    if (Array.isArray(body.sizes)) updates.sizes = body.sizes;
    if (Array.isArray(body.colors)) updates.colors = body.colors;
    if (body.readyToShip !== undefined) updates.readyToShip = Boolean(body.readyToShip);
    if (body.isNew !== undefined) updates.isNew = Boolean(body.isNew);
    if (body.isBestseller !== undefined) updates.isBestseller = Boolean(body.isBestseller);
    if (body.deliveryDays !== undefined) updates.deliveryDays = String(body.deliveryDays).trim();
    if (body.description !== undefined) updates.description = String(body.description).trim();
    if (body.fabric !== undefined) updates.fabric = String(body.fabric).trim();
    if (body.care !== undefined) updates.care = String(body.care).trim();
    if (Array.isArray(body.palette) && body.palette.length === 3) {
      updates.palette = [
        String(body.palette[0]),
        String(body.palette[1]),
        String(body.palette[2]),
      ];
    }
    if (body.patternType !== undefined) updates.patternType = String(body.patternType);

    const [updated] = await db
      .update(products)
      .set(updates)
      .where(eq(products.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ product: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const [deleted] = await db
      .delete(products)
      .where(eq(products.id, id))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
