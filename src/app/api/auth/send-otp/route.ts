import crypto from "crypto";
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
    const body = await req.json().catch(() => ({}));
    const phone = body.phone ? String(body.phone).trim() : user.phone;

    if (!phone) {
      return NextResponse.json(
        { error: "Mobile number is required for verification" },
        { status: 400 }
      );
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await db
      .update(profiles)
      .set({
        phone,
        otpCode: otp,
        otpExpiresAt: expiresAt,
      })
      .where(eq(profiles.id, user.id));

    // If Resend API key is configured, send real email OTP; otherwise return demoOtp for local testing
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "Aza Fashions <onboarding@resend.dev>",
          to: [user.email],
          subject: "Your Aza Fashions Verification OTP",
          html: `<p>Your 6-digit verification code is <strong>${otp}</strong>. It expires in 10 minutes.</p>`,
        }),
      });
      return NextResponse.json({
        sent: true,
        email: user.email,
        phone,
      });
    }

    return NextResponse.json({
      sent: true,
      email: user.email,
      phone,
      demoOtp: otp,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to send OTP";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
