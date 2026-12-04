import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Run `npm run build` first. Every mutation uses an isolated temporary database.
const directory = mkdtempSync(join(tmpdir(), "cms-model-workflow-"));
const port = Number(process.env.CMS_TEST_PORT || 3314);
assert(Number.isInteger(port) && port >= 1024 && port <= 65535);
const origin = `http://localhost:${port}`;
const credentials = Object.fromEntries(["EDITOR", "REVIEWER", "PUBLISHER", "ADMIN"].map((role) => [`CMS_${role}_PASSWORD`, randomBytes(24).toString("hex")]));
const env = { ...process.env, ...credentials, NODE_ENV: "production", VERCEL: "1", TMPDIR: directory, CMS_ORIGIN: origin, CMS_SESSION_SECRET: randomBytes(32).toString("hex") };
delete env.CMS_DATABASE_PATH;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { cwd: fileURLToPath(new URL("../", import.meta.url)), env, stdio: ["ignore", "pipe", "pipe"] });
const cookies = {};
let logs = "";
server.stdout.setEncoding("utf8");
server.stderr.on("data", (value) => { logs += value; });
async function request(path, { role = "editor", body, method = body ? "POST" : "GET" } = {}) {
  return fetch(origin + path, { method, redirect: "manual", signal: AbortSignal.timeout(30000), headers: { Origin: origin, ...(cookies[role] ? { Cookie: cookies[role] } : {}), ...(body ? { "Content-Type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
}
async function json(path, options = {}, status = 200) {
  const response = await request(path, options), value = await response.text();
  assert.equal(response.status, status, `${path}: ${value}`);
  return JSON.parse(value);
}
function draftInput(document) {
  const payload = document.payload;
  return { ...payload, summary: payload.summary.length >= 20 ? payload.summary : "Ringkasan pengujian model konten CMS.", version: document.version, note: "Uji model CMS pada database terisolasi", entries: payload.model.mode === "collection" ? payload.entries : undefined };
}
async function publish(document) {
  for (const [action, role] of [["submit", "editor"], ["approve", "reviewer"], ["publish", "publisher"]]) {
    document = (await json(`/api/cms/documents/${document.id}/workflow`, { role, body: { action, version: document.version } })).document;
  }
  return document;
}
try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Next.js startup timed out. Build the app first.")), 20000);
    server.once("exit", () => { clearTimeout(timer); reject(new Error("Next.js server stopped before becoming ready.")); });
    server.stdout.on("data", (value) => { logs += value; if (value.includes("Ready")) { clearTimeout(timer); resolve(); } });
  });
  for (const role of ["editor", "reviewer", "publisher", "admin"]) {
    const response = await request("/api/cms/session", { role, body: { email: `${role}@sampoerna.local`, password: credentials[`CMS_${role.toUpperCase()}_PASSWORD`] } });
    assert.equal(response.status, 200);
    cookies[role] = response.headers.get("set-cookie").split(";")[0];
  }
  const listing = (await json("/api/cms/documents")).documents;
  assert.deepEqual([...new Set(listing.map((document) => document.model.mode))].sort(), ["article", "collection", "template"]);
  const documentAt = async (path) => (await json(`/api/cms/documents/${listing.find((entry) => entry.path === path).id}`)).document;

  let template = await documentAt("/article/open-banking");
  const input = draftInput(template);
  await json(`/api/cms/documents/${template.id}`, { method: "PATCH", body: { ...input, model: { mode: "article", template: "article", version: 1 } } }, 403);
  await json(`/api/cms/documents/${template.id}`, { method: "PATCH", body: { ...input, blocks: [] } }, 403);
  await json(`/api/cms/documents/${template.id}`, { method: "PATCH", body: { ...input, presentation: { ...input.presentation, css: "display:none" } } }, 400);
  await json(`/api/cms/documents/${template.id}`, { role: "reviewer", method: "PATCH", body: input }, 403);
  template = (await json(`/api/cms/documents/${template.id}`, { role: "admin", method: "PATCH", body: { ...input, presentation: { ...input.presentation, "hero.line1": "Draft terstruktur uji CMS.", "services.0.title": "Kapabilitas dengan judul baru" } } })).document;
  assert(!(await (await fetch(origin + template.path)).text()).includes("Draft terstruktur uji CMS."));
  const preview = `${template.path}?cms-preview=${template.id}`;
  assert((await (await request(preview)).text()).includes("Kapabilitas dengan judul baru"));
  assert(!(await (await fetch(origin + preview)).text()).includes("Draft terstruktur uji CMS."));
  template = (await json(`/api/cms/documents/${template.id}/workflow`, { role: "admin", body: { action: "submit", version: template.version } })).document;
  await json(`/api/cms/documents/${template.id}/workflow`, { role: "admin", body: { action: "approve", version: template.version } }, 403);
  template = (await json(`/api/cms/documents/${template.id}/workflow`, { role: "reviewer", body: { action: "approve", version: template.version } })).document;
  template = (await json(`/api/cms/documents/${template.id}/workflow`, { role: "publisher", body: { action: "publish", version: template.version } })).document;
  assert((await (await fetch(origin + template.path)).text()).includes("Draft terstruktur uji CMS."));

  let collection = await documentAt("/hubungan-investor/fakta-material");
  const originalCount = collection.payload.entries.length;
  collection = (await json(`/api/cms/documents/${collection.id}`, { method: "PATCH", body: { ...draftInput(collection), entries: collection.payload.entries.map((entry, index) => index === 0 ? { ...entry, title: "Fakta Material Uji Koleksi 2026" } : entry) } })).document;
  assert.equal(collection.payload.entries.length, originalCount);
  assert(collection.payload.entries[0].date);
  collection = await publish(collection);
  assert((await (await fetch(origin + "/hubungan-investor")).text()).includes("Fakta Material Uji Koleksi 2026"));

  let article = (await json("/api/cms/documents", { body: { kind: "news", path: "/news/detail/cms-model-workflow-test", title: "Artikel Uji Model CMS", summary: "Artikel untuk pengujian blok fleksibel dan alur publikasi CMS.", image: "", imageAlt: "", blocks: [{ type: "paragraph", text: "Isi artikel uji." }, { type: "quote", text: "Kutipan terverifikasi.", attribution: "Tim editorial" }, { type: "image", src: "/smb-hero.webp", alt: "Ilustrasi", caption: "Caption gambar uji" }] } }, 201)).document;
  article = await publish(article);
  const html = await (await fetch(origin + article.path)).text();
  assert(html.includes("article-quote") && html.includes("article-inline-image") && html.includes("Caption gambar uji"));
  const revisions = (await json(`/api/cms/documents/${template.id}`)).revisions;
  assert(revisions.some((revision) => revision.payload.presentation?.["hero.line1"] === "Draft terstruktur uji CMS."));
  console.log("CMS workflow OK: model locks, RBAC, maker–checker, draft isolation, authenticated preview, publication, collections and article blocks.");
} catch (error) {
  console.error(logs);
  throw error;
} finally {
  if (server.exitCode === null) { const stopped = once(server, "exit"); server.kill("SIGTERM"); await stopped; }
  rmSync(directory, { recursive: true, force: true });
}
