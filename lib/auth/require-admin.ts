import { cookies } from "next/headers";
import {
  getAdminCookieName,
  verifyAdminSessionToken,
} from "@/lib/auth/admin-session";

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(getAdminCookieName())?.value;
  return verifyAdminSessionToken(token);
}

export async function requireAdmin(): Promise<void> {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    throw new Error("UNAUTHORIZED: Admin authentication required.");
  }
}
