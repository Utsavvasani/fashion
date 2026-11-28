import { NextRequest, NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/db";
import { designers } from "@/db/schema";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await db
      .select()
      .from(designers)
      .orderBy(asc(designers.name));
    return NextResponse.json({ designers: rows });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load designers";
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
    const name = String(body.name || "").trim();
    const specialty = String(body.specialty || "").trim();
    const city = String(body.city || "New Delhi").trim();

    if (!name || !specialty) {
      return NextResponse.json(
        { error: "Designer name and specialty are required" },
        { status: 400 }
      );
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const [created] = await db
      .insert(designers)
      .values({
        name,
        slug,
        specialty,
        city,
        featured: Boolean(body.featured),
        accentColor: String(body.accentColor || "#b5451b"),
      })
      .returning();

    return NextResponse.json({ designer: created }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create designer";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
