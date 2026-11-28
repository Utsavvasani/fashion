import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { getCurrentUserProfile } from "@/lib/userAuth";

export async function POST(req: NextRequest) {
  const user = await getCurrentUserProfile();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const otp = String(body.otp || "").trim();
    const phone = body.phone ? String(body.phone).trim() : user.phone;

    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, user.id));

    if (!profile || !profile.otpCode || !profile.otpExpiresAt) {
      return NextResponse.json(
        { error: "Please request a new OTP first" },
        { status: 400 }
      );
    }

    if (new Date() > new Date(profile.otpExpiresAt)) {
      return NextResponse.json(
        { error: "OTP has expired. Please request a new one." },
        { status: 400 }
      );
    }

    if (profile.otpCode !== otp) {
      return NextResponse.json(
        { error: "Invalid OTP code. Please check and try again." },
        { status: 400 }
      );
    }

    await db
      .update(profiles)
      .set({
        phone,
        isVerified: true,
        isPhoneVerified: true,
        otpCode: null,
        otpExpiresAt: null,
      })
      .where(eq(profiles.id, user.id));

    const updatedUser = await getCurrentUserProfile();
    return NextResponse.json({ verified: true, user: updatedUser });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Verification failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
