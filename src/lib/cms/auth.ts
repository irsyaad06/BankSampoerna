import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { appendAudit, cmsConfigured, database, demoMode, passwordMatches } from "./store";
import { CmsError, type CmsUser } from "./types";
import { createSessionToken, sessionSigningKey, SESSION_SECONDS, verifySessionToken } from "./session-token";

const COOKIE = "sampoerna_cms_session";
const digest = (token: string) => createHash("sha256").update(token).digest("hex");
const usesSignedSessions = () => process.env.VERCEL === "1" && !demoMode;

export async function currentUser(): Promise<CmsUser | null> {
  // Always read the request cookies, even when credentials are not configured
  // at build time, so Next.js cannot prerender a shared login redirect.
  const token = (await cookies()).get(COOKIE)?.value;
  if (!cmsConfigured) return null;
  if (!token) return null;
  if (usesSignedSessions()) {
    const id = verifySessionToken(token, sessionSigningKey());
    if (!id) return null;
    // Resolve identity and permissions from this instance's configured accounts,
    // not from client-controlled role fields or another instance's session table.
    const user = database().prepare("SELECT id,name,email,role,is_demo FROM cms_users WHERE id=?").get(id) as (CmsUser & { is_demo: number }) | undefined;
    if (!user || user.is_demo) return null;
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const row = database().prepare("SELECT u.id,u.name,u.email,u.role,u.is_demo FROM cms_sessions s JOIN cms_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?").get(digest(token), new Date().toISOString()) as (CmsUser & { is_demo: number }) | undefined;
  if (!row || !demoMode && row.is_demo) return null;
  return { id: row.id, name: row.name, email: row.email, role: row.role };
}
export async function requireUser() {
  const user = await currentUser();
  if (!user) throw new CmsError("Sesi berakhir. Silakan masuk kembali.", 401);
  return user;
}
export async function login(emailValue: unknown, passwordValue: unknown) {
  if (!cmsConfigured) throw new CmsError("CMS produksi belum dikonfigurasi. Tetapkan kredensial server untuk seluruh peran.", 503);
  if (typeof emailValue !== "string" || emailValue.length > 160 || typeof passwordValue !== "string" || passwordValue.length > 256) throw new CmsError("Email atau kata sandi tidak valid.", 401);
  const email = emailValue.trim().toLowerCase(), db = database();
  const limit = db.prepare("SELECT count,reset_at FROM cms_login_limits WHERE email=?").get(email) as { count: number; reset_at: string } | undefined;
  if (limit && limit.count >= 8 && limit.reset_at > new Date().toISOString()) throw new CmsError("Terlalu banyak percobaan. Coba kembali setelah 15 menit.", 429);
  const row = db.prepare("SELECT * FROM cms_users WHERE email=?").get(email) as (CmsUser & { password_hash: string; is_demo: number }) | undefined;
  const valid = row && (demoMode || !row.is_demo) && passwordMatches(passwordValue, row.password_hash);
  if (!valid) {
    // Run the same expensive derivation for unknown accounts to reduce account enumeration.
    if (!row) passwordMatches(passwordValue, "a".repeat(32) + ":" + "0".repeat(128));
    const count = limit && limit.reset_at > new Date().toISOString() ? limit.count + 1 : 1;
    db.prepare("INSERT INTO cms_login_limits VALUES(?,?,?) ON CONFLICT(email) DO UPDATE SET count=excluded.count,reset_at=excluded.reset_at").run(email, count, new Date(Date.now() + 15 * 60000).toISOString());
    throw new CmsError("Email atau kata sandi tidak sesuai.", 401);
  }
  db.prepare("DELETE FROM cms_login_limits WHERE email=?").run(email);
  let token: string;
  if (usesSignedSessions()) {
    token = createSessionToken(row.id, sessionSigningKey());
  } else {
    db.prepare("DELETE FROM cms_sessions WHERE expires_at<?").run(new Date().toISOString());
    token = randomBytes(32).toString("hex");
    db.prepare("INSERT INTO cms_sessions VALUES(?,?,?)").run(digest(token), row.id, new Date(Date.now() + SESSION_SECONDS * 1000).toISOString());
  }
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: !demoMode, sameSite: "strict", path: "/", maxAge: SESSION_SECONDS });
  const user: CmsUser = { id: row.id, name: row.name, email: row.email, role: row.role };
  appendAudit(user, "login", null, "Masuk ke CMS", "Sesi editorial dimulai");
  return user;
}
export async function logout() {
  const store = await cookies(), token = store.get(COOKIE)?.value;
  const user = await currentUser();
  if (token && !usesSignedSessions()) database().prepare("DELETE FROM cms_sessions WHERE token_hash=?").run(digest(token));
  if (user) appendAudit(user, "logout", null, "Keluar dari CMS", "Sesi editorial diakhiri");
  store.delete(COOKIE);
}
