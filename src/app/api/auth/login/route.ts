import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import {
  USER_COOKIE_NAME,
  createUserSessionToken,
  hashPassword,
  verifyPassword,
} from "@/lib/userAuth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.email, email));

    if (!profile) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // If profile was seeded without a passwordHash yet, allow setting it on first login or verify existing hash
    if (profile.passwordHash) {
      if (!verifyPassword(password, profile.passwordHash)) {
        return NextResponse.json(
          { error: "Invalid email or password" },
          { status: 401 }
        );
      }
    } else {
      await db
        .update(profiles)
        .set({ passwordHash: hashPassword(password) })
        .where(eq(profiles.id, profile.id));
    }

    const token = createUserSessionToken(profile.id);
    const res = NextResponse.json({ authenticated: true, email: profile.email });

    res.cookies.set(USER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });

    return res;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
