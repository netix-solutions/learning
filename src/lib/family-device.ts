import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Remembers that a grown-up handed this device to their children ("Let Maya
 * play"), so brothers and sisters can take turns without the grown-up's password.
 * It opens nothing but that parent's children: the parent's own pages still ask
 * for the password. A device a child signed in to with a PIN or a QR code never
 * gets it, and signing out takes it away.
 */
const COOKIE = "ss-family-device";
const DAYS = 90;

function sign(parentId: string, until: number) {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  return createHmac("sha256", secret).update(`family-device:${parentId}:${until}`).digest("base64url");
}

export async function rememberFamilyDevice(parentId: string) {
  const until = Date.now() + DAYS * 86_400_000;
  (await cookies()).set(COOKIE, `${parentId}.${until}.${sign(parentId, until)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DAYS * 86_400,
  });
}

export async function forgetFamilyDevice() {
  (await cookies()).delete(COOKIE);
}

/** The parent who handed over this device, if that still holds. */
export async function familyDeviceParent(): Promise<string | null> {
  const [parentId, until, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!parentId || !signature || !(Number(until) > Date.now())) return null;
  const given = Buffer.from(signature);
  const expected = Buffer.from(sign(parentId, Number(until)));
  return given.length === expected.length && timingSafeEqual(given, expected) ? parentId : null;
}
