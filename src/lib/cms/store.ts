import { DatabaseSync } from "node:sqlite";
import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { sourcePages, sourceTitle } from "@/app/source-content";
import { defaultCampaigns } from "./default-campaigns";
import { blocksToText, textToBlocks } from "./content-format";
import { resolveDatabasePath } from "./database-path";
import { bodyPolicy, contentModelFor, withContentModel } from "./content-models";
import { allowedImage, validateModeContent } from "./content-validation";
import { CmsError, canEdit, canPublish, canReview, type CmsAudit, type CmsDocument, type CmsKind, type CmsMedia, type CmsPayload, type CmsRevision, type CmsStatus, type CmsSummary, type CmsUser, type HeroCampaign } from "./types";

const accounts = [
  { id: "cms-editor", role: "editor" as const, name: "Nadia Putri", email: "editor@sampoerna.local", env: "CMS_EDITOR_PASSWORD" },
  { id: "cms-reviewer", role: "reviewer" as const, name: "Arif Pratama", email: "reviewer@sampoerna.local", env: "CMS_REVIEWER_PASSWORD" },
  { id: "cms-publisher", role: "publisher" as const, name: "Dinda Maharani", email: "publisher@sampoerna.local", env: "CMS_PUBLISHER_PASSWORD" },
  { id: "cms-admin", role: "admin" as const, name: "Administrator", email: "admin@sampoerna.local", env: "CMS_ADMIN_PASSWORD" },
];
export const demoMode = process.env.NODE_ENV !== "production";
export const cmsConfigured = demoMode || accounts.every((account) => (process.env[account.env]?.length ?? 0) >= 14);
export const demoAccounts = accounts.map(({ email, role, name }) => ({ email, role, name }));
export const DEMO_PASSWORD = "SahabatDemo!2026";
const now = () => new Date().toISOString();
const hash = (text: string) => createHash("sha256").update(text).digest("hex");
const globals = globalThis as typeof globalThis & { __sampoernaCms?: { path: string; db: DatabaseSync } };
type Row = { id: string; path: string; kind: CmsKind; status: CmsStatus; version: number; payload: string; editor_id: string; editor_name: string; approved_by: string | null; published_json: string | null; published_version: number | null; created_at: string; updated_at: string; published_at: string | null };

export function passwordHash(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}
export function passwordMatches(password: string, stored: string) {
  const [salt, digest] = stored.split(":");
  if (!salt || !digest || digest.length !== 128) return false;
  return timingSafeEqual(Buffer.from(digest, "hex"), scryptSync(password, salt, 64));
}
export function database() {
  const path = resolveDatabasePath();
  if (globals.__sampoernaCms?.path === path) return globals.__sampoernaCms.db;
  mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS cms_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS cms_users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, role TEXT NOT NULL, password_hash TEXT NOT NULL, is_demo INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS cms_sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES cms_users(id), expires_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS cms_login_limits (email TEXT PRIMARY KEY, count INTEGER NOT NULL, reset_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS cms_documents (id TEXT PRIMARY KEY, path TEXT UNIQUE NOT NULL, kind TEXT NOT NULL, status TEXT NOT NULL, version INTEGER NOT NULL, payload TEXT NOT NULL, editor_id TEXT NOT NULL, editor_name TEXT NOT NULL, approved_by TEXT, published_json TEXT, published_version INTEGER, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, published_at TEXT);
    CREATE TABLE IF NOT EXISTS cms_revisions (id INTEGER PRIMARY KEY AUTOINCREMENT, document_id TEXT NOT NULL REFERENCES cms_documents(id), version INTEGER NOT NULL, status TEXT NOT NULL, payload TEXT NOT NULL, actor_name TEXT NOT NULL, note TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS cms_audit (id INTEGER PRIMARY KEY AUTOINCREMENT, actor_id TEXT NOT NULL, actor_name TEXT NOT NULL, actor_role TEXT NOT NULL, action TEXT NOT NULL, document_id TEXT, title TEXT NOT NULL, note TEXT NOT NULL, created_at TEXT NOT NULL, previous_hash TEXT NOT NULL, hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS cms_media (id TEXT PRIMARY KEY, url TEXT UNIQUE NOT NULL, alt TEXT NOT NULL, credit TEXT NOT NULL, created_at TEXT NOT NULL, created_by TEXT NOT NULL, source TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS cms_documents_kind ON cms_documents(kind,status);
    CREATE INDEX IF NOT EXISTS cms_revisions_document ON cms_revisions(document_id,id);
  `);
  for (const account of accounts) {
    const configuredPassword = process.env[account.env];
    if (!demoMode && (!configuredPassword || configuredPassword.length < 14)) continue;
    const password = configuredPassword || DEMO_PASSWORD;
    const previous = db.prepare("SELECT password_hash FROM cms_users WHERE id=?").get(account.id) as { password_hash: string } | undefined;
    if (!previous) db.prepare("INSERT INTO cms_users VALUES(?,?,?,?,?,?)").run(account.id, account.name, account.email, account.role, passwordHash(password), configuredPassword ? 0 : 1);
    else if (!passwordMatches(password, previous.password_hash)) {
      db.prepare("UPDATE cms_users SET password_hash=?,is_demo=? WHERE id=?").run(passwordHash(password), configuredPassword ? 0 : 1, account.id);
      db.prepare("DELETE FROM cms_sessions WHERE user_id=?").run(account.id);
    } else if (configuredPassword) db.prepare("UPDATE cms_users SET is_demo=0 WHERE id=?").run(account.id);
  }
  if (!db.prepare("SELECT value FROM cms_meta WHERE key='seed-v1'").get()) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const excluded = new Set(["/", "/product", "/news", "/contact", "/office", "/tetang-kami"]);
      for (const page of sourcePages.filter((page) => !excluded.has(page.path))) {
        const kind: CmsKind = page.path.startsWith("/news/detail/") || page.path.startsWith("/kepedulian-sosial/") ? "news" : page.path.startsWith("/article/") || page.path.startsWith("/institusi-keuangan") || page.path === "/probiz" ? "product" : "page";
        const title = sourceTitle(page);
        const lead = page.blocks.find((block) => block.type === "paragraph" && block.text.length > 70);
        const payload: CmsPayload = { title, summary: lead?.type === "paragraph" ? lead.text.slice(0, 420) : "", blocks: page.blocks, image: page.images[0]?.url || "", imageAlt: page.images[0]?.alt || title, seoDescription: lead?.type === "paragraph" ? lead.text.slice(0, 160) : "", sourceUrl: page.sourceUrl, displayDate: page.blocks.find((block) => block.type === "paragraph" && /^\d{1,2}\s+\w+\s+20\d{2}\s*\|/.test(block.text))?.type === "paragraph" ? (page.blocks.find((block) => block.type === "paragraph" && /^\d{1,2}\s+\w+\s+20\d{2}\s*\|/.test(block.text)) as { text: string }).text.split("|")[0].trim() : "" };
        const id = `source-${hash(page.path).slice(0, 18)}`;
        db.prepare("INSERT OR IGNORE INTO cms_documents VALUES(?,?,?,'published',1,?,?,?,NULL,?,1,?,?,?)").run(id, page.path, kind, JSON.stringify(payload), "cms-editor", "Impor sumber bank", JSON.stringify(payload), page.fetchedAt, page.fetchedAt, page.fetchedAt);
      }
      defaultCampaigns.forEach((campaign, position) => {
        const payload: CmsPayload = { title: campaign.tag, summary: campaign.description, blocks: [], image: campaign.image, imageAlt: campaign.alt, seoDescription: "", sourceUrl: "", displayDate: "", campaign: { ...campaign, position } };
        db.prepare("INSERT OR IGNORE INTO cms_documents VALUES(?,?,?,'published',1,?,?,?,NULL,?,1,?,?,?)").run(`hero-${position + 1}`, `/campaign/${["personal", "business", "digital"][position]}`, "campaign", JSON.stringify(payload), "cms-editor", "Konfigurasi awal", JSON.stringify(payload), now(), now(), now());
      });
      const media = new Map<string, { url: string; alt: string }>();
      sourcePages.forEach((page) => page.images.forEach((image) => media.set(image.url, image)));
      defaultCampaigns.forEach((campaign) => media.set(campaign.image, { url: campaign.image, alt: campaign.alt }));
      for (const item of media.values()) db.prepare("INSERT OR IGNORE INTO cms_media VALUES(?,?,?,?,?,?,?)").run(hash(item.url).slice(0, 20), item.url, item.alt, item.url.startsWith("/") ? "Aset prototipe" : "Sumber Bank Sampoerna — periksa hak penggunaan", now(), "Impor sumber", "source");
      db.prepare("INSERT INTO cms_meta VALUES('seed-v1',?)").run(now());
      db.exec("COMMIT");
    } catch (error) { db.exec("ROLLBACK"); db.close(); throw error; }
  }
  globals.__sampoernaCms = { path, db };
  return db;
}

function hydratePayload(path: string, kind: CmsKind, value: CmsPayload): CmsPayload {
  const payload = withContentModel(path, kind, value);
  const source = sourcePages.find((page) => page.path === path);
  if (payload.model?.mode === "collection" && payload.entries === undefined) {
    payload.entries = payload.model.template === "documents" ? (source?.documents || []).map((document, index) => ({
      id: `document-${index}`, title: document.label, url: document.url, description: "", image: "", imageAlt: "",
      date: source?.blocks.flatMap((block) => block.type === "table" ? block.rows : []).find((row) => row.some((cell) => cell.text === document.label))?.[0]?.text || "",
    })) : (source?.images || []).filter((image) => image.alt).map((image, index) => {
      const i = source?.blocks.findIndex((block) => block.type === "heading" && block.text === image.alt) ?? -1;
      const role = i >= 0 ? source?.blocks[i + 1] : undefined;
      const group = (source?.blocks.slice(0, Math.max(i, 0)).filter((block) => block.type === "heading" && ["Dewan Komisaris", "Jajaran Manajemen"].includes(block.text)).at(-1));
      return { id: `person-${index}`, title: image.alt, url: "", date: "", image: image.url, imageAlt: image.alt, description: role?.type === "paragraph" ? role.text : "", group: group?.type === "heading" ? group.text : "Manajemen" };
    });
  }
  return payload;
}
function decode(row: Row): CmsDocument {
  return { id: row.id, path: row.path, kind: row.kind, status: row.status, version: row.version, payload: hydratePayload(row.path, row.kind, JSON.parse(row.payload)), editorId: row.editor_id, editorName: row.editor_name, approvedBy: row.approved_by, publishedVersion: row.published_version, createdAt: row.created_at, updatedAt: row.updated_at, publishedAt: row.published_at };
}
export function getDocument(id: string) {
  const row = database().prepare("SELECT * FROM cms_documents WHERE id=?").get(id) as Row | undefined;
  return row ? decode(row) : null;
}
export function listDocuments(): CmsSummary[] {
  return (database().prepare("SELECT * FROM cms_documents ORDER BY updated_at DESC").all() as Row[]).map((row) => {
    const { payload, ...rest } = decode(row);
    return { ...rest, title: payload.title, summary: payload.summary, image: payload.image, model: contentModelFor(rest.path, rest.kind) };
  });
}
export function getPublicRow(path: string): { managed: boolean; payload: CmsPayload | null; updatedAt: string; publishedAt: string | null } {
  const row = database().prepare("SELECT kind,published_json,published_at,updated_at FROM cms_documents WHERE path=?").get(path) as { kind: CmsKind; published_json: string | null; published_at: string | null; updated_at: string } | undefined;
  return { managed: !!row, payload: row?.published_json ? hydratePayload(path, row.kind, JSON.parse(row.published_json)) : null, updatedAt: row?.updated_at || now(), publishedAt: row?.published_at || null };
}
export function publishedCampaigns(): HeroCampaign[] {
  return (database().prepare("SELECT published_json FROM cms_documents WHERE kind='campaign' AND published_json IS NOT NULL").all() as { published_json: string }[]).map((row) => (JSON.parse(row.published_json) as CmsPayload).campaign).filter((campaign): campaign is HeroCampaign & { position: number } => !!campaign).sort((a, b) => a.position - b.position);
}
export function publishedNews() {
  return (database().prepare("SELECT path,published_json,published_at FROM cms_documents WHERE kind='news'").all() as { path: string; published_json: string | null; published_at: string | null }[]).map((row) => ({ path: row.path, payload: row.published_json ? JSON.parse(row.published_json) as CmsPayload : null, publishedAt: row.published_at }));
}
function transaction<T>(callback: () => T): T {
  const db = database();
  db.exec("BEGIN IMMEDIATE");
  try { const result = callback(); db.exec("COMMIT"); return result; } catch (error) { db.exec("ROLLBACK"); throw error; }
}
export function appendAudit(user: CmsUser, action: string, documentId: string | null, title: string, note: string) {
  const db = database();
  const previous = db.prepare("SELECT hash FROM cms_audit ORDER BY id DESC LIMIT 1").get() as { hash: string } | undefined;
  const createdAt = now(), previousHash = previous?.hash || "genesis";
  const digest = hash(JSON.stringify([previousHash, user.id, user.name, user.role, action, documentId, title, note, createdAt]));
  db.prepare("INSERT INTO cms_audit(actor_id,actor_name,actor_role,action,document_id,title,note,created_at,previous_hash,hash) VALUES(?,?,?,?,?,?,?,?,?,?)").run(user.id, user.name, user.role, action, documentId, title, note, createdAt, previousHash, digest);
}
function revision(document: CmsDocument, user: CmsUser, note: string) {
  database().prepare("INSERT INTO cms_revisions(document_id,version,status,payload,actor_name,note,created_at) VALUES(?,?,?,?,?,?,?)").run(document.id, document.version, document.status, JSON.stringify(document.payload), user.name, note, now());
}
function text(value: unknown, label: string, maximum: number, required = false) {
  if (typeof value !== "string" || value.length > maximum || required && !value.trim()) throw new CmsError(`${label} tidak valid (maksimal ${maximum} karakter).`);
  return value.trim();
}
function safeImage(url: string) {
  return allowedImage(url);
}
export function validateMediaUrl(value: unknown) {
  const url = text(value, "URL gambar", 2000, true);
  if (!safeImage(url)) throw new CmsError("Gunakan gambar JPG, PNG, WebP, atau AVIF dari aset lokal atau domain gambar yang diizinkan.");
  return url;
}
function validatePayload(input: Record<string, unknown>, previous: CmsPayload | undefined, kind: CmsKind, path: string): CmsPayload {
  const title = text(input.title, "Judul", 220, true), summary = text(input.summary ?? "", "Ringkasan", 700);
  const image = text(input.image ?? "", "Gambar", 2000);
  if (!safeImage(image)) throw new CmsError("URL gambar tidak diizinkan.");
  const imageAlt = text(input.imageAlt ?? "", "Deskripsi gambar", 300);
  if (image && !imageAlt) throw new CmsError("Deskripsi alternatif gambar wajib diisi.");
  const bodyText = text(input.bodyText ?? blocksToText(previous?.blocks || []), "Isi konten", 180000);
  const payload: CmsPayload = { title, summary, image, imageAlt, seoDescription: text(input.seoDescription ?? "", "Deskripsi SEO", 180), sourceUrl: previous?.sourceUrl || "", displayDate: previous?.displayDate || "", blocks: previous && bodyText === blocksToText(previous.blocks).trim() ? previous.blocks : textToBlocks(bodyText) };
  if (kind === "campaign") {
    const item = input.campaign as Record<string, unknown> | undefined;
    if (!item || !Array.isArray(item.title) || item.title.length !== 3) throw new CmsError("Kampanye memerlukan tiga baris headline.");
    const lines = item.title.map((line) => text(line, "Baris headline", 24, true));
    const href = text(item.href, "Tujuan CTA", 300, true);
    if (!(href.startsWith("/") && !href.startsWith("//") && !href.includes("\\") || /^#[a-z0-9-]+$/i.test(href)) || /^\/(cms|api)(\/|$)/.test(href)) throw new CmsError("CTA kampanye harus menuju halaman publik lokal atau anchor yang valid.");
    if (!image) throw new CmsError("Gambar kampanye wajib diisi.");
    const position = Number(item.position);
    if (!Number.isInteger(position) || position < 0 || position > 20) throw new CmsError("Urutan kampanye harus 0–20.");
    payload.campaign = { label: text(item.label, "Label", 70, true), title: lines, description: summary, cta: text(item.cta, "Teks CTA", 32, true), href, tag: text(item.tag, "Tag", 40, true), caption: text(item.caption, "Caption", 70), captionBold: text(item.captionBold, "Caption utama", 70), image, alt: imageAlt, position };
  }
  return validateModeContent(path, kind, input, payload, previous);
}
export function createDocument(user: CmsUser, input: Record<string, unknown>) {
  if (!canEdit(user.role)) throw new CmsError("Akses editor diperlukan.", 403);
  const kind = input.kind as CmsKind;
  if (!["page", "product", "news", "campaign"].includes(kind)) throw new CmsError("Jenis konten tidak valid.");
  const path = text(input.path, "URL halaman", 250, true);
  if (["/product", "/news", "/contact", "/office", "/direktori"].includes(path)) throw new CmsError("URL ini memakai template aplikasi khusus dan tidak dapat diganti melalui editor halaman.");
  if (!/^\/[a-z0-9][a-z0-9/-]*$/.test(path) || path.includes("//") || /^\/(cms|api|home|_next)(\/|$)/.test(path) || path.endsWith("/")) throw new CmsError("Gunakan URL lokal seperti /article/nama-produk, tanpa spasi atau garis miring di akhir.");
  if (kind === "campaign" && !path.startsWith("/campaign/")) throw new CmsError("URL internal kampanye harus dimulai dengan /campaign/.");
  if (kind === "news" && !path.startsWith("/news/detail/")) throw new CmsError("URL berita harus dimulai dengan /news/detail/.");
  const payload = validatePayload(input, undefined, kind, path);
  return transaction(() => {
    if (database().prepare("SELECT id FROM cms_documents WHERE path=?").get(path)) throw new CmsError("URL ini sudah digunakan.", 409);
    const id = randomUUID(), timestamp = now();
    database().prepare("INSERT INTO cms_documents VALUES(?,?,?,'draft',1,?,?,?,NULL,NULL,NULL,?,?,NULL)").run(id, path, kind, JSON.stringify(payload), user.id, user.name, timestamp, timestamp);
    const document = getDocument(id)!;
    revision(document, user, "Draft pertama dibuat");
    appendAudit(user, "create", id, payload.title, "Draft pertama dibuat");
    return document;
  });
}
export function saveDocument(user: CmsUser, id: string, input: Record<string, unknown>) {
  if (!canEdit(user.role)) throw new CmsError("Akses editor diperlukan.", 403);
  return transaction(() => {
    const document = getDocument(id);
    if (!document) throw new CmsError("Konten tidak ditemukan.", 404);
    if (document.version !== input.version) throw new CmsError("Konten berubah di sesi lain. Muat ulang sebelum menyimpan agar perubahan tidak tertimpa.", 409);
    if (["in_review", "archived"].includes(document.status)) throw new CmsError("Konten sedang direview atau diarsipkan. Kembalikan ke draft terlebih dahulu.", 409);
    const payload = validatePayload(input, document.payload, document.kind, document.path);
    const note = text(input.note ?? "", "Catatan perubahan", 700, true);
    database().prepare("UPDATE cms_documents SET payload=?,status='draft',version=version+1,editor_id=?,editor_name=?,approved_by=NULL,updated_at=? WHERE id=?").run(JSON.stringify(payload), user.id, user.name, now(), id);
    const saved = getDocument(id)!;
    revision(saved, user, note);
    appendAudit(user, "save", id, payload.title, note);
    return saved;
  });
}
export function transitionDocument(user: CmsUser, id: string, input: Record<string, unknown>) {
  return transaction(() => {
    const document = getDocument(id);
    if (!document) throw new CmsError("Konten tidak ditemukan.", 404);
    if (document.version !== input.version) throw new CmsError("Versi konten sudah berubah. Muat ulang terlebih dahulu.", 409);
    const action = input.action;
    let status: CmsStatus = document.status;
    const note = text(input.note ?? "", "Catatan", 700);
    if (action === "submit" && canEdit(user.role) && document.status === "draft") {
      const model = contentModelFor(document.path, document.kind);
      if (document.payload.summary.length < 20 || model.mode === "collection" && !document.payload.entries?.length || bodyPolicy(model) !== "locked" && !document.payload.blocks.length && !document.payload.image) throw new CmsError("Lengkapi ringkasan (minimal 20 karakter) dan konten atau entri sebelum mengajukan review.");
      status = "in_review";
    } else if (action === "approve" && canReview(user.role) && document.status === "in_review") {
      if (document.editorId === user.id) throw new CmsError("Prinsip maker–checker: Anda tidak dapat menyetujui konten yang terakhir Anda edit.", 403);
      status = "approved";
    } else if (action === "request_changes" && canReview(user.role) && document.status === "in_review") {
      if (note.length < 8) throw new CmsError("Jelaskan revisi yang diperlukan, minimal 8 karakter.");
      status = "draft";
    } else if (action === "publish" && canPublish(user.role) && document.status === "approved" && document.approvedBy) {
      status = "published";
      database().prepare("UPDATE cms_documents SET published_json=payload,published_version=version+1,published_at=? WHERE id=?").run(now(), id);
    } else if (action === "unpublish" && canPublish(user.role) && document.publishedVersion !== null) {
      if (note.length < 8) throw new CmsError("Alasan penarikan wajib diisi, minimal 8 karakter.");
      status = "draft";
      database().prepare("UPDATE cms_documents SET published_json=NULL,published_version=NULL,published_at=NULL WHERE id=?").run(id);
    } else if (action === "archive" && user.role === "admin" && document.publishedVersion === null && document.status !== "archived") {
      if (note.length < 8) throw new CmsError("Alasan pengarsipan wajib diisi.");
      status = "archived";
    } else if (action === "restore" && canEdit(user.role) && document.status === "archived") status = "draft";
    else throw new CmsError("Aksi tidak diizinkan untuk peran atau status konten ini.", 403);
    database().prepare("UPDATE cms_documents SET status=?,version=version+1,approved_by=?,updated_at=? WHERE id=?").run(status, action === "approve" ? user.id : action === "submit" || action === "request_changes" || action === "restore" ? null : document.approvedBy, now(), id);
    const saved = getDocument(id)!;
    revision(saved, user, note || String(action));
    appendAudit(user, String(action), id, saved.payload.title, note || String(action));
    return saved;
  });
}
export function listRevisions(id: string): CmsRevision[] {
  return (database().prepare("SELECT * FROM cms_revisions WHERE document_id=? ORDER BY id DESC LIMIT 30").all(id) as { id: number; version: number; status: CmsStatus; payload: string; actor_name: string; note: string; created_at: string }[]).map((row) => ({ id: row.id, version: row.version, status: row.status, payload: JSON.parse(row.payload), actorName: row.actor_name, note: row.note, createdAt: row.created_at }));
}
export function listAudit(limit = 500): CmsAudit[] {
  return (database().prepare("SELECT * FROM cms_audit ORDER BY id DESC LIMIT ?").all(Math.min(limit, 5000)) as { id: number; actor_id: string; actor_name: string; actor_role: string; action: string; document_id: string | null; title: string; note: string; created_at: string; hash: string }[]).map((row) => ({ id: row.id, actorId: row.actor_id, actorName: row.actor_name, actorRole: row.actor_role, action: row.action, documentId: row.document_id, title: row.title, note: row.note, createdAt: row.created_at, hash: row.hash }));
}
export function listMedia(): CmsMedia[] {
  return (database().prepare("SELECT * FROM cms_media ORDER BY created_at DESC,id").all() as { id: string; url: string; alt: string; credit: string; created_at: string; created_by: string; source: "source" | "editor" }[]).map((row) => ({ id: row.id, url: row.url, alt: row.alt, credit: row.credit, createdAt: row.created_at, createdBy: row.created_by, source: row.source }));
}
export function addMedia(user: CmsUser, input: Record<string, unknown>) {
  if (!canEdit(user.role)) throw new CmsError("Akses editor diperlukan.", 403);
  const url = validateMediaUrl(input.url), alt = text(input.alt, "Deskripsi alternatif", 300, true), credit = text(input.credit ?? "", "Sumber / kredit gambar", 500, true);
  return transaction(() => {
    if (database().prepare("SELECT id FROM cms_media WHERE url=?").get(url)) throw new CmsError("Gambar ini sudah terdaftar.", 409);
    const id = randomUUID();
    database().prepare("INSERT INTO cms_media VALUES(?,?,?,?,?,?,?)").run(id, url, alt, credit, now(), user.name, "editor");
    appendAudit(user, "add_media", null, alt, credit);
    return id;
  });
}
export function listUsers(): CmsUser[] {
  return database().prepare("SELECT id,name,email,role FROM cms_users ORDER BY role").all() as CmsUser[];
}
export function checkAuditIntegrity() {
  const rows = database().prepare("SELECT * FROM cms_audit ORDER BY id").all() as { actor_id: string; actor_name: string; actor_role: string; action: string; document_id: string | null; title: string; note: string; created_at: string; previous_hash: string; hash: string }[];
  let previous = "genesis";
  for (const row of rows) {
    if (row.previous_hash !== previous || row.hash !== hash(JSON.stringify([previous, row.actor_id, row.actor_name, row.actor_role, row.action, row.document_id, row.title, row.note, row.created_at]))) return false;
    previous = row.hash;
  }
  return true;
}
export function dailyEditorialActivity() {
  const dayKey = (date: Date) => new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Jakarta" }).format(date);
  const rows = database().prepare("SELECT strftime('%Y-%m-%d',created_at,'+7 hours') AS day,COUNT(*) AS count FROM cms_audit WHERE action IN ('create','save','publish','approve','submit') AND created_at>=? GROUP BY day").all(new Date(Date.now() - 7 * 86400000).toISOString()) as { day: string; count: number }[];
  return Array.from({ length: 7 }, (_, index) => { const date = new Date(Date.now() - (6 - index) * 86400000), key = dayKey(date); return { date: key, label: new Intl.DateTimeFormat("id-ID", { weekday: "short", timeZone: "Asia/Jakarta" }).format(date), count: rows.find((row) => row.day === key)?.count || 0 }; });
}
