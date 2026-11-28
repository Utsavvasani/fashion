import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { addresses } from "@/db/schema";
import { getCurrentUserProfile } from "@/lib/userAuth";

export async function POST(req: NextRequest) {
  const user = await getCurrentUserProfile();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const label = String(body.label || "Home").trim();
    const addressType = String(body.addressType || "both").trim();
    const fullName = String(body.fullName || "").trim();
    const phone = String(body.phone || user.phone).trim();
    const line1 = String(body.line1 || "").trim();
    const city = String(body.city || "").trim();
    const state = String(body.state || "").trim();
    const pincode = String(body.pincode || "").trim();

    if (!fullName || !line1 || !city || !pincode) {
      return NextResponse.json(
        { error: "Full name, street address, city, and pincode are required" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(addresses)
      .values({
        profileId: user.id,
        label,
        addressType: ["shipping", "billing", "both"].includes(addressType)
          ? addressType
          : "both",
        fullName,
        phone,
        line1,
        city,
        state,
        pincode,
        isDefault: user.addresses.length === 0,
      })
      .returning();

    return NextResponse.json({ address: created }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save address";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
