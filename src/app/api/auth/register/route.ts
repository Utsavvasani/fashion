import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import {
  USER_COOKIE_NAME,
  createUserSessionToken,
  hashPassword,
} from "@/lib/userAuth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");

    if (!name || !email || !phone || password.length < 6) {
      return NextResponse.json(
        { error: "Name, email, mobile number, and password (min 6 chars) are required" },
        { status: 400 }
      );
    }

    const existing = await db
      .select({ id: profiles.id })
      .from(profiles)
      .where(eq(profiles.email, email));

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const [created] = await db
      .insert(profiles)
      .values({
        name,
        email,
        phone,
        passwordHash: hashPassword(password),
        isVerified: false,
        isPhoneVerified: false,
        azaCashInr: 1000,
        walletInr: 0,
      })
      .returning();

    const token = createUserSessionToken(created.id);
    const res = NextResponse.json(
      {
        user: {
          id: created.id,
          name: created.name,
          email: created.email,
          phone: created.phone,
          isVerified: created.isVerified,
          isPhoneVerified: created.isPhoneVerified,
          preferredSize: created.preferredSize,
          azaCashInr: created.azaCashInr,
          walletInr: created.walletInr,
          addresses: [],
          orders: [],
        },
      },
      { status: 201 }
    );

    res.cookies.set(USER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });

    return res;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Registration failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
