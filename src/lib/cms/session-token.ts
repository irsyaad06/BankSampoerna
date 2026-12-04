import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION_SECONDS = 8 * 60 * 60;
const passwordVariables = ["CMS_EDITOR_PASSWORD", "CMS_REVIEWER_PASSWORD", "CMS_PUBLISHER_PASSWORD", "CMS_ADMIN_PASSWORD"];

export function sessionSigningKey(env: Record<string, string | undefined> = process.env) {
  const passwords = passwordVariables.map((name) => env[name] || "");
  if (passwords.some((password) => password.length < 14)) throw new Error("CMS production credentials are not configured.");
  if (env.CMS_SESSION_SECRET && env.CMS_SESSION_SECRET.length < 32) throw new Error("CMS_SESSION_SECRET must contain at least 32 characters.");
  // Stable across instances; rotating credentials also invalidates existing cookies.
  // An independent random secret is recommended, but existing preview deployments
  // can derive a private signing key from their four server-only credentials.
  return createHash("sha256").update(JSON.stringify(["sampoerna-cms-session-v1", env.CMS_SESSION_SECRET || "", ...passwords])).digest();
}

export function createSessionToken(subject: string, key: Uint8Array, now = Date.now()) {
  const payload = Buffer.from(JSON.stringify({
    v: 1,
    sub: subject,
    exp: Math.floor(now / 1000) + SESSION_SECONDS,
    nonce: randomBytes(16).toString("hex"),
  })).toString("base64url");
  return `${payload}.${createHmac("sha256", key).update(payload).digest("base64url")}`;
}

export function verifySessionToken(token: string, key: Uint8Array, now = Date.now()): string | null {
  if (token.length > 2048) return null;
  const parts = token.split(".");
  if (parts.length !== 2 || !parts.every((part) => /^[A-Za-z0-9_-]+$/.test(part))) return null;
  const [payload, signature] = parts;
  const expected = createHmac("sha256", key).update(payload).digest();
  const actual = Buffer.from(signature, "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    const seconds = Math.floor(now / 1000);
    if (!data || data.v !== 1 || typeof data.sub !== "string" || !data.sub || data.sub.length > 100
      || !Number.isSafeInteger(data.exp) || data.exp <= seconds || data.exp > seconds + SESSION_SECONDS) return null;
    return data.sub;
  } catch {
    return null;
  }
}
