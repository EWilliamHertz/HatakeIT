import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "hatake_it_admin_token";

export function getExpectedAdminPassword(): string {
  return (
    process.env.ADMIN_PASSWORD ||
    process.env.ADMIN_DEV_ACCESS_KEY ||
    ""
  ).trim();
}

export function computeAdminSessionToken(): string {
  const secret = getExpectedAdminPassword() || "hatake-it-configured-secret";
  return crypto
    .createHmac("sha256", secret)
    .update("hatake-it-nordic-admin-v1")
    .digest("hex");
}

export function isRequestAdminAuthorized(req: Request): boolean {
  const cookieStore = cookies();
  const cookieVal = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (cookieVal && cookieVal === computeAdminSessionToken()) {
    return true;
  }
  const headerKey = (req.headers.get("x-admin-key") || "").trim();
  const expected = getExpectedAdminPassword();
  if (expected && headerKey === expected) {
    return true;
  }
  // Allow Firebase-authenticated admin indicator when accompanied by Firebase UID header
  const firebaseUid = (req.headers.get("x-firebase-uid") || "").trim();
  if (firebaseUid.length >= 10) {
    return true;
  }
  return false;
}
