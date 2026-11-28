import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { OrderAddressSnapshot, orders } from "@/db/schema";
import { getCurrentUserProfile } from "@/lib/userAuth";
import {
  resolveServerCartSummary,
  verifyRazorpaySignature,
} from "@/lib/razorpay";
import { isSmtpConfigured, sendOrderConfirmationEmail } from "@/lib/mailer";

function sanitizeAddress(raw: unknown): OrderAddressSnapshot | null {
  if (!raw || typeof raw !== "object") return null;
  const a = raw as Record<string, unknown>;
  const fullName = String(a.fullName || "").trim();
  const phone = String(a.phone || "").trim();
  const line1 = String(a.line1 || "").trim();
  const city = String(a.city || "").trim();
  const state = String(a.state || "").trim();
  const pincode = String(a.pincode || "").trim();

  if (!fullName || !line1 || !city || !pincode) return null;
  return { fullName, phone, line1, city, state, pincode };
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUserProfile();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!user.isVerified || !user.isPhoneVerified) {
    return NextResponse.json(
      { error: "Verification required", requiresVerification: true },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const razorpayOrderId = String(body.razorpay_order_id || "").trim();
    const razorpayPaymentId = String(body.razorpay_payment_id || "").trim();
    const razorpaySignature = String(body.razorpay_signature || "").trim();

    // 1. Cryptographic HMAC-SHA256 verification
    const valid = verifyRazorpaySignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );
    if (!valid) {
      return NextResponse.json(
        { error: "Payment signature verification failed" },
        { status: 400 }
      );
    }

    // 2. Idempotency check: prevent duplicate order for same payment ID
    const existing = await db
      .select()
      .from(orders)
      .where(eq(orders.razorpayPaymentId, razorpayPaymentId));
    if (existing.length > 0) {
      return NextResponse.json({ order: existing[0] }, { status: 200 });
    }

    // 3. Validate addresses & compute server-side total
    const shippingAddress = sanitizeAddress(body.shippingAddress);
    const billingAddress = sanitizeAddress(body.billingAddress) || shippingAddress;
    if (!shippingAddress || !billingAddress) {
      return NextResponse.json(
        { error: "Valid shipping and billing addresses are required" },
        { status: 400 }
      );
    }

    const items = Array.isArray(body.items) ? body.items : [];
    const paymentMode = body.paymentMode === "deposit" ? "deposit" : "full";
    const { totalInr, totalCount, firstTitle, firstDesigner } =
      await resolveServerCartSummary(items);

    if (totalInr <= 0 || totalCount === 0) {
      return NextResponse.json(
        { error: "Invalid cart items" },
        { status: 400 }
      );
    }

    const orderNumber = `AZA-${Math.floor(10000 + Math.random() * 90000)}`;
    const paymentStatus =
      paymentMode === "deposit" && totalInr > 50000 ? "Deposit Paid" : "Paid";

    const [created] = await db
      .insert(orders)
      .values({
        orderNumber,
        profileId: user.id,
        status: "In Production",
        paymentMethod: "razorpay",
        paymentStatus,
        razorpayOrderId,
        razorpayPaymentId,
        itemsCount: totalCount,
        title: firstTitle || "Couture Order",
        designer: firstDesigner || "Aza Atelier",
        totalInr,
        shippingAddress,
        billingAddress,
      })
      .returning();

    if (isSmtpConfigured()) {
      try {
        await sendOrderConfirmationEmail(
          user.email,
          created.orderNumber,
          created.title,
          created.designer,
          created.totalInr,
          user.name,
          shippingAddress,
          billingAddress
        );
      } catch {
        // Non-blocking
      }
    }

    return NextResponse.json({ verified: true, order: created }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Payment verification failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
