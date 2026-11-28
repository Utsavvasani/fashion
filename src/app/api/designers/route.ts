import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { designers } from "@/db/schema";
import { DESIGNERS } from "@/services/catalog";
import { Designer } from "@/types";

export async function GET() {
  try {
    const rows = await db
      .select()
      .from(designers)
      .orderBy(asc(designers.name));

    if (rows.length === 0) {
      return NextResponse.json({ designers: DESIGNERS, source: "fallback" });
    }

    const mapped: Designer[] = rows.map((d) => ({
      id: d.id,
      name: d.name,
      slug: d.slug,
      specialty: d.specialty,
      city: d.city,
      featured: d.featured,
      accentColor: d.accentColor,
    }));

    return NextResponse.json({ designers: mapped, source: "supabase" });
  } catch {
    return NextResponse.json({ designers: DESIGNERS, source: "fallback" });
  }
}
