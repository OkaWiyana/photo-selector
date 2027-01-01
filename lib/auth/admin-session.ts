const COOKIE_NAME = "admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const encoder = new TextEncoder();

function cleanEnv(value?: string): string {
  if (!value) return "";
  return value.replace(/^['"]|['"]$/g, "").trim();
}

function getSessionSecret(): string {
  // Prefer dedicated secret; fall back to ADMIN_PASSWORD so a single env var still works.
  return cleanEnv(process.env.ADMIN_SESSION_SECRET) || cleanEnv(process.env.ADMIN_PASSWORD);
}

export function isAdminAuthConfigured(): boolean {
  return cleanEnv(process.env.ADMIN_PASSWORD).length > 0;
}

export function getAdminCookieName(): string {
  return COOKIE_NAME;
}

export function getAdminCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  return {
    path: "/",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    maxAge,
  };
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(input: string): Uint8Array | null {
  try {
    const padded = input.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(input.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function hmacSha256(secret: string, message: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return new Uint8Array(sig);
}

async function timingSafeStringEqual(a: string, b: string): Promise<boolean> {
  const secret = "const-time-compare";
  const [hashA, hashB] = await Promise.all([hmacSha256(secret, a), hmacSha256(secret, b)]);
  if (hashA.length !== hashB.length) return false;
  let diff = 0;
  for (let i = 0; i < hashA.length; i++) {
    diff |= hashA[i] ^ hashB[i];
  }
  return diff === 0;
}

export async function verifySecretValue(candidate: string, expected: string): Promise<boolean> {
  if (!candidate || !expected) return false;
  return timingSafeStringEqual(candidate, expected);
}

export async function deriveCookieToken(purpose: string, secret: string): Promise<string> {
  const sig = await hmacSha256(secret, purpose);
  return toBase64Url(sig);
}

export async function verifyAdminPassword(inputPassword: string): Promise<boolean> {
  const configured = cleanEnv(process.env.ADMIN_PASSWORD);
  if (!configured || !inputPassword) return false;
  return timingSafeStringEqual(inputPassword, configured);
}

export async function createAdminSessionToken(): Promise<string> {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("ADMIN_PASSWORD is not configured.");
  }

  const payload = JSON.stringify({
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  });
  const encodedPayload = toBase64Url(encoder.encode(payload));
  const signature = await hmacSha256(secret, encodedPayload);
  return `${encodedPayload}.${toBase64Url(signature)}`;
}

export async function verifyAdminSessionToken(token?: string | null): Promise<boolean> {
  const secret = getSessionSecret();
  if (!secret || !token) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [encodedPayload, encodedSig] = parts;
  if (!encodedPayload || !encodedSig) return false;

  const expectedSig = toBase64Url(await hmacSha256(secret, encodedPayload));
  const sigMatch = await timingSafeStringEqual(encodedSig, expectedSig);
  if (!sigMatch) return false;

  const payloadBytes = fromBase64Url(encodedPayload);
  if (!payloadBytes) return false;

  try {
    const payload = JSON.parse(new TextDecoder().decode(payloadBytes)) as {
      role?: string;
      exp?: number;
    };
    if (payload.role !== "admin") return false;
    if (typeof payload.exp !== "number" || payload.exp < Math.floor(Date.now() / 1000)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function sanitizeRedirectPath(nextPath?: string | null): string {
  if (!nextPath || typeof nextPath !== "string") return "/admin";
  // Allow only same-origin relative paths
  if (!nextPath.startsWith("/") || nextPath.startsWith("//") || nextPath.startsWith("/\\")) {
    return "/admin";
  }
  return nextPath;
}
