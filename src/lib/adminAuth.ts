import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "aza_admin_session";

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || "aza-default-dev-secret";
}

export function getAdminCredentials() {
  return {
    email: process.env.ADMIN_EMAIL || "admin@azafashions.com",
    password: process.env.ADMIN_PASSWORD || "admin123",
  };
}

export function createAdminSessionToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, role: "admin", iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(
  token: string | undefined
): { email: string } | null {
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
    if (parsed.role === "admin" && typeof parsed.email === "string") {
      return { email: parsed.email };
    }
    return null;
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<{ email: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}
