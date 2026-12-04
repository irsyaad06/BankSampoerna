import { bodyPolicy, contentModelFor, templateFields, withContentModel } from "./content-models";
import { CmsError, type CmsEntry, type CmsKind, type CmsPayload, type ContentBlock } from "./types";

export function allowedImage(value: string) {
  if (!value) return true;
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") && !value.includes("..")) return /^\/[\w./%-]+\.(png|jpe?g|webp|avif)$/i.test(value);
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && (
      ["statics.banksampoerna.com", "www.banksampoerna.com", "images.unsplash.com"].includes(url.hostname)
      || url.hostname === "storage.googleapis.com" && url.pathname.startsWith("/statics.banksampoerna.com/")
    ) && /\.(png|jpe?g|webp|avif)$/i.test(url.pathname);
  } catch { return false; }
}
function text(value: unknown, label: string, max: number, required = false) {
  if (typeof value !== "string" || value.length > max || required && !value.trim()) throw new CmsError(`${label} tidak valid (maksimal ${max} karakter).`);
  return value.trim();
}
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new CmsError("Format field konten tidak valid.");
  return value as Record<string, unknown>;
}
function validatedBlocks(value: unknown): ContentBlock[] {
  if (!Array.isArray(value) || value.length > 500) throw new CmsError("Artikel maksimal 500 blok.");
  return value.map((value): ContentBlock => {
    const block = record(value);
    if (block.type === "paragraph" || block.type === "heading") return { type: block.type, text: text(block.text, "Teks blok", block.type === "heading" ? 300 : 30000) };
    if (block.type === "quote") return { type: "quote", text: text(block.text, "Kutipan", 3000), attribution: text(block.attribution ?? "", "Atribusi kutipan", 200) };
    if (block.type === "image") {
      const src = text(block.src, "Gambar artikel", 2000, true);
      if (!allowedImage(src)) throw new CmsError("URL gambar artikel tidak diizinkan.");
      return { type: "image", src, alt: text(block.alt, "Deskripsi gambar artikel", 300, true), caption: text(block.caption ?? "", "Caption", 700) };
    }
    if (block.type === "list") {
      if (!Array.isArray(block.items) || block.items.length > 200 || typeof block.ordered !== "boolean") throw new CmsError("Daftar tidak valid.");
      return { type: "list", ordered: block.ordered, items: block.items.map((item) => text(item, "Item daftar", 10000)) };
    }
    if (block.type === "table") {
      if (!Array.isArray(block.rows) || block.rows.length > 500) throw new CmsError("Tabel tidak valid.");
      return { type: "table", rows: block.rows.map((value) => {
        if (!Array.isArray(value) || value.length > 30) throw new CmsError("Baris tabel tidak valid.");
        return value.map((value) => {
          const cell = record(value);
          const colSpan = Number(cell.colSpan), rowSpan = Number(cell.rowSpan);
          if (![colSpan, rowSpan].every((n) => Number.isInteger(n) && n > 0 && n <= 100) || typeof cell.header !== "boolean") throw new CmsError("Struktur sel tabel tidak valid.");
          return { text: text(cell.text, "Isi sel", 10000), header: cell.header, colSpan, rowSpan };
        });
      }) };
    }
    throw new CmsError("Jenis blok tidak diizinkan.");
  });
}
function structure(blocks: ContentBlock[]) {
  return blocks.map((block) => block.type === "table" ? [block.type, block.rows.map((row) => row.map(({ header, colSpan, rowSpan }) => ({ header, colSpan, rowSpan })))] : block.type === "list" ? [block.type, block.ordered, block.items.length] : block.type);
}
function validateEntries(value: unknown, template: string): CmsEntry[] {
  if (!Array.isArray(value) || value.length > 1000) throw new CmsError("Data maksimal 1.000 entri.");
  const ids = new Set<string>();
  return value.map((value) => {
    const entry = record(value), id = text(entry.id, "ID entri", 100, true);
    if (!/^[a-zA-Z0-9-]+$/.test(id) || ids.has(id)) throw new CmsError("ID entri harus unik dan valid.");
    ids.add(id);
    const url = text(entry.url ?? "", "URL dokumen", 2000, template === "documents");
    if (url) {
      let parsed: URL;
      try { parsed = new URL(url); } catch { throw new CmsError("URL dokumen tidak valid."); }
      const bankHost = ["statics.banksampoerna.com", "www.banksampoerna.com", "banksampoerna.com"].includes(parsed.hostname)
        || parsed.hostname === "storage.googleapis.com" && parsed.pathname.startsWith("/statics.banksampoerna.com/");
      if (parsed.protocol !== "https:" || parsed.username || parsed.password || template === "documents" && (!bankHost || !/\.pdf$/i.test(parsed.pathname))) throw new CmsError("Dokumen harus menggunakan tautan HTTPS PDF dari domain sumber bank.");
    }
    const image = text(entry.image ?? "", "Gambar entri", 2000), imageAlt = text(entry.imageAlt ?? "", "Deskripsi gambar", 300, !!image);
    if (!allowedImage(image)) throw new CmsError("Gambar entri tidak diizinkan.");
    return { id, title: text(entry.title, "Nama entri", 500, true), url, image, imageAlt, description: text(entry.description ?? "", "Keterangan", 3000), date: text(entry.date ?? "", "Tanggal atau periode", 100), group: text(entry.group ?? "", "Kelompok", 100) };
  });
}

export function validateModeContent(path: string, kind: CmsKind, input: Record<string, unknown>, payload: CmsPayload, previous?: CmsPayload) {
  const model = contentModelFor(path, kind);
  if (input.model !== undefined) {
    const supplied = record(input.model);
    if (supplied.mode !== model.mode || supplied.template !== model.template || supplied.version !== model.version || Object.keys(supplied).some((key) => !["mode", "template", "version"].includes(key))) throw new CmsError("Model dan template halaman dikunci oleh aplikasi.", 403);
  }
  const result = withContentModel(path, kind, payload);
  const schema = templateFields(model.template, previous?.blocks || payload.blocks);
  const values = input.presentation === undefined ? previous?.presentation || result.presentation || {} : record(input.presentation);
  const keys = new Set(schema.map((field) => field.key));
  if (Object.keys(values).some((key) => !keys.has(key))) throw new CmsError("Field template tidak dikenal.");
  result.presentation = Object.fromEntries(schema.map((field) => [field.key, text(values[field.key] ?? field.default, field.label, field.max, field.required)]));
  for (const [key, value] of Object.entries(result.presentation)) {
    if (key.endsWith(".image") && !allowedImage(value)) throw new CmsError("Gambar template tidak diizinkan.");
  }
  const policy = bodyPolicy(model);
  if (input.blocks !== undefined) {
    const blocks = validatedBlocks(input.blocks);
    if (policy === "locked" && JSON.stringify(blocks) !== JSON.stringify(previous?.blocks || [])) throw new CmsError("Struktur halaman dikunci. Gunakan field template atau editor data.", 403);
    if (policy === "text-only" && previous && JSON.stringify(structure(blocks)) !== JSON.stringify(structure(previous.blocks))) throw new CmsError("Jumlah, jenis, dan struktur blok dikunci. Hanya teks yang dapat diubah.", 403);
    result.blocks = blocks;
  } else if (policy !== "flexible" && previous && (policy === "locked" ? JSON.stringify(payload.blocks) !== JSON.stringify(previous.blocks) : JSON.stringify(structure(payload.blocks)) !== JSON.stringify(structure(previous.blocks)))) {
    throw new CmsError("Struktur konten tidak dapat diubah melalui editor teks.", 403);
  }
  if (policy === "locked") result.blocks = previous?.blocks || [];
  if (model.mode === "collection") {
    result.entries = validateEntries(input.entries ?? previous?.entries ?? [], model.template);
    if (model.template === "documents") {
      result.blocks = result.entries.some((entry) => entry.date) ? [{ type: "table", rows: [
        ["Tanggal / periode", "Perihal"].map((text) => ({ text, header: true, colSpan: 1, rowSpan: 1 })),
        ...result.entries.map((entry) => [entry.date, entry.title].map((text) => ({ text, header: false, colSpan: 1, rowSpan: 1 }))),
      ] }] : [];
    }
  } else if (input.entries !== undefined) throw new CmsError("Halaman ini bukan koleksi data.");
  return result;
}
