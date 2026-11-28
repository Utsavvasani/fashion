import crypto from "crypto";
import { cookies } from "next/headers";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { addresses, orders, profiles } from "@/db/schema";

export const USER_COOKIE_NAME = "aza_user_session";

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || "aza-user-session-secret-2026";
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, key] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createUserSessionToken(profileId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ profileId, iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyUserSessionToken(
  token: string | undefined
): { profileId: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");

  if (
    sig.length !== expectedSig.length ||
    !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof parsed.profileId === "string") {
      return { profileId: parsed.profileId };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getCurrentUserProfile() {
  const cookieStore = await cookies();
  const token = cookieStore.get(USER_COOKIE_NAME)?.value;
  const session = verifyUserSessionToken(token);
  if (!session) return null;

  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, session.profileId));

  if (!profile) return null;

  const userAddresses = await db
    .select()
    .from(addresses)
    .where(eq(addresses.profileId, profile.id));

  const userOrders = await db
    .select()
    .from(orders)
    .where(eq(orders.profileId, profile.id))
    .orderBy(desc(orders.createdAt));

  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    isVerified: profile.isVerified,
    isPhoneVerified: profile.isPhoneVerified,
    preferredSize: profile.preferredSize,
    azaCashInr: profile.azaCashInr,
    walletInr: profile.walletInr,
    addresses: userAddresses.map((a) => ({
      id: a.id,
      label: a.label,
      addressType: (a.addressType as "shipping" | "billing" | "both") || "both",
      fullName: a.fullName,
      phone: a.phone,
      line1: a.line1,
      city: a.city,
      state: a.state,
      pincode: a.pincode,
      isDefault: a.isDefault,
    })),
    orders: userOrders.map((o) => ({
      id: o.orderNumber,
      date: new Date(o.createdAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status: o.status as "Delivered" | "In Production" | "Dispatched" | "Cancelled",
      paymentStatus: o.paymentStatus,
      razorpayPaymentId: o.razorpayPaymentId,
      itemsCount: o.itemsCount,
      title: o.title,
      designer: o.designer,
      totalInr: o.totalInr,
      shippingAddress: o.shippingAddress,
      billingAddress: o.billingAddress,
    })),
  };
}
