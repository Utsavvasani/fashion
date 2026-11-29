import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";

export async function GET() {
  try {
    await db.execute(sql`SELECT 1`);
    return NextResponse.json({ status: "ok", database: "connected" });
  } catch (error) {
    const err = error as Error & { cause?: { message?: string; code?: string } };
    return NextResponse.json(
      {
        status: "error",
        message: err.message || "Database connection failed",
        cause: err.cause?.message || null,
        code: err.cause?.code || null,
      },
      { status: 500 }
    );
  }
}
