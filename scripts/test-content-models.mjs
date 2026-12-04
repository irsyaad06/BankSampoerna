import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import test from "node:test";
import ts from "typescript";

// Compile the small, server-independent schema modules without importing Next.js.
const require = createRequire(import.meta.url), cache = new Map();
function load(path) {
  const filename = resolve(dirname(fileURLToPath(import.meta.url)), path);
  if (cache.has(filename)) return cache.get(filename).exports;
  const compiledModule = { exports: {} };
  cache.set(filename, compiledModule);
  const compiled = ts.transpileModule(readFileSync(filename, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const localRequire = (name) => name.startsWith(".") ? load(resolve(dirname(filename), `${name}.ts`)) : require(name);
  new Function("require", "module", "exports", compiled)(localRequire, compiledModule, compiledModule.exports);
  return compiledModule.exports;
}
const models = load("../src/lib/cms/content-models.ts");
const { allowedImage, validateModeContent } = load("../src/lib/cms/content-validation.ts");
const base = { title: "Konten uji", summary: "Ringkasan untuk pengujian model konten.", blocks: [{ type: "paragraph", text: "Isi awal." }], image: "", imageAlt: "", seoDescription: "", sourceUrl: "", displayDate: "" };

test("route function, not /article alone, determines the editing model", () => {
  assert.equal(models.contentModelFor("/news/detail/berita", "news").mode, "article");
  assert.equal(models.contentModelFor("/article/open-banking", "product").template, "open-banking");
  assert.equal(models.contentModelFor("/about", "page").mode, "template");
  assert.equal(models.contentModelFor("/hubungan-investor/fakta-material", "page").mode, "collection");
  assert.equal(models.contentModelFor("/about/management", "page").template, "people");
});
test("template switching and unknown presentation fields fail closed", () => {
  const previous = models.withContentModel("/about", "page", base);
  assert.throws(() => validateModeContent("/about", "page", { model: { mode: "article", template: "article", version: 1 } }, base, previous), /dikunci/);
  assert.throws(() => validateModeContent("/about", "page", { presentation: { ...previous.presentation, css: "display:none" } }, base, previous), /tidak dikenal/);
});
test("template values change without altering structural blocks", () => {
  const previous = models.withContentModel("/about", "page", base);
  const next = validateModeContent("/about", "page", { presentation: { ...previous.presentation, "hero.line1": "Pesan yang baru." } }, base, previous);
  assert.equal(next.presentation["hero.line1"], "Pesan yang baru.");
  assert.deepEqual(next.blocks, previous.blocks);
  assert.throws(() => validateModeContent("/about", "page", { blocks: [] }, base, previous), /dikunci/);
});
test("text-only slots preserve block and table structure", () => {
  const previous = models.withContentModel("/article/bank-sahabat-sampoerna", "product", base);
  const next = validateModeContent("/article/bank-sahabat-sampoerna", "product", { blocks: [{ type: "paragraph", text: "Isi yang diperbaiki." }] }, base, previous);
  assert.equal(next.blocks[0].text, "Isi yang diperbaiki.");
  assert.throws(() => validateModeContent("/article/bank-sahabat-sampoerna", "product", { blocks: [{ type: "heading", text: "Diubah" }] }, base, previous), /dikunci/);
});
test("articles allow image and quote blocks but reject arbitrary HTML block types", () => {
  const next = validateModeContent("/news/detail/uji", "news", { blocks: [{ type: "quote", text: "Pesan terverifikasi.", attribution: "Sumber" }, { type: "image", src: "/smb-hero.webp", alt: "Ilustrasi", caption: "" }] }, base);
  assert.equal(next.blocks[0].type, "quote");
  assert.equal(next.blocks[1].type, "image");
  assert.throws(() => validateModeContent("/news/detail/uji", "news", { blocks: [{ type: "html", html: "<script />" }] }, base), /tidak diizinkan/);
});
test("collection entries retain dates and reject duplicate IDs or non-bank PDF URLs", () => {
  const entry = { id: "document-1", title: "Laporan uji 2026", url: "https://statics.banksampoerna.com/report.pdf", date: "Desember 2026", description: "", image: "", imageAlt: "" };
  const next = validateModeContent("/hubungan-investor/fakta-material", "page", { entries: [entry] }, base);
  assert.equal(next.entries[0].date, "Desember 2026");
  assert.equal(next.blocks[0].type, "table");
  assert.throws(() => validateModeContent("/hubungan-investor/fakta-material", "page", { entries: [entry, entry] }, base), /unik/);
  assert.throws(() => validateModeContent("/hubungan-investor/fakta-material", "page", { entries: [{ ...entry, url: "https://example.com/report.pdf" }] }, base), /domain sumber bank/);
});
test("presentation length limits and image domains are enforced", () => {
  const previous = models.withContentModel("/about", "page", base);
  assert.throws(() => validateModeContent("/about", "page", { presentation: { ...previous.presentation, "hero.line1": "a".repeat(71) } }, base, previous), /maksimal 70/);
  assert.equal(allowedImage("https://storage.googleapis.com/statics.banksampoerna.com/uploads/a.png"), true);
  assert.equal(allowedImage("https://storage.googleapis.com/untrusted-bucket/a.png"), false);
});
