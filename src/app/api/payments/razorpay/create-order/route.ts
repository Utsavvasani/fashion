import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserProfile } from "@/lib/userAuth";
import { resolveServerCartSummary } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  const user = await getCurrentUserProfile();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in before making a payment", requiresAuth: true },
      { status: 401 }
    );
  }

  if (!user.isVerified || !user.isPhoneVerified) {
    return NextResponse.json(
      {
        error: "Please verify your email and mobile number via OTP first.",
        requiresVerification: true,
      },
      { status: 403 }
    );
  }

  try {
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay credentials are not configured on the server" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const items = Array.isArray(body.items) ? body.items : [];
    const paymentMode = body.paymentMode === "deposit" ? "deposit" : "full";

    // Authoritative server-side price calculation from Supabase
    const { totalInr } = await resolveServerCartSummary(items);
    if (totalInr <= 0) {
      return NextResponse.json(
        { error: "No valid items found in cart" },
        { status: 400 }
      );
    }

    const chargeInr =
      paymentMode === "deposit" && totalInr > 50000 ? 50000 : totalInr;

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: chargeInr * 100, // Razorpay expects amount in paise
        currency: "INR",
        receipt: `aza_rcpt_${Date.now()}`,
        notes: {
          customerEmail: user.email,
          customerPhone: user.phone,
        },
      }),
    });

    const rzpData = await rzpRes.json();
    if (!rzpRes.ok) {
      return NextResponse.json(
        { error: rzpData?.error?.description || "Failed to create Razorpay order" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      orderId: rzpData.id,
      amount: rzpData.amount,
      currency: rzpData.currency,
      keyId,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Payment initialization failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
