import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { OrderAddressSnapshot, orders } from "@/db/schema";
import { getCurrentUserProfile } from "@/lib/userAuth";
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
    return NextResponse.json(
      { error: "Please sign in before placing an order", requiresAuth: true },
      { status: 401 }
    );
  }

  if (!user.isVerified || !user.isPhoneVerified) {
    return NextResponse.json(
      {
        error:
          "Please verify your email and mobile number via OTP before placing an order.",
        requiresVerification: true,
      },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const items = Array.isArray(body.items) ? body.items : [];
    const totalInr = Number(body.totalInr) || 0;

    const shippingAddress = sanitizeAddress(body.shippingAddress);
    const billingAddress = sanitizeAddress(body.billingAddress) || shippingAddress;

    if (!shippingAddress || !billingAddress) {
      return NextResponse.json(
        { error: "Valid shipping and billing addresses are required" },
        { status: 400 }
      );
    }

    if (items.length === 0 || totalInr <= 0) {
      return NextResponse.json(
        { error: "Cart items and valid total are required" },
        { status: 400 }
      );
    }

    const first = items[0];
    const orderNumber = `AZA-${Math.floor(10000 + Math.random() * 90000)}`;
    const totalCount = items.reduce(
      (sum: number, i: { quantity?: number }) => sum + (i.quantity || 1),
      0
    );

    const [created] = await db
      .insert(orders)
      .values({
        orderNumber,
        profileId: user.id,
        status: "In Production",
        itemsCount: totalCount,
        title: String(first.title || "Couture Order"),
        designer: String(first.designer || "Aza Atelier"),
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
        // Non-blocking: order is already saved in Supabase
      }
    }

    return NextResponse.json({ order: created }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to place order";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
