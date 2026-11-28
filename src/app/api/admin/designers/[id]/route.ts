import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/db";
import { designers } from "@/db/schema";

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
    if (body.featured !== undefined) updates.featured = Boolean(body.featured);
    if (body.city !== undefined) updates.city = String(body.city);
    if (body.specialty !== undefined) updates.specialty = String(body.specialty);

    const [updated] = await db
      .update(designers)
      .set(updates)
      .where(eq(designers.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Designer not found" }, { status: 404 });
    }

    return NextResponse.json({ designer: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update designer";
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
      .delete(designers)
      .where(eq(designers.id, id))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: "Designer not found" }, { status: 404 });
    }

    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete designer";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
