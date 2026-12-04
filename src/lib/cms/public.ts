import { getSourcePage, type SourcePage } from "@/app/source-content";
import { getDocument, getPublicRow, publishedNews } from "./store";
import { currentUser } from "./auth";
import { notFound } from "next/navigation";
import type { CmsPayload } from "./types";
import type { NewsItem } from "@/app/news-archive";

export const publicCmsPage = getPublicRow;
export function cmsSourcePage(path: string): SourcePage | undefined {
  const row = getPublicRow(path);
  if (!row.payload) return undefined;
  return cmsPayloadSource(path, row.payload, row.publishedAt || row.updatedAt);
}
export function cmsPayloadSource(path: string, payload: CmsPayload, date = new Date().toISOString()): SourcePage {
  const original = getSourcePage(path);
  let blocks = payload.blocks;
  if (payload.model?.template === "people") {
    const names = new Set(original?.images.map((image) => image.alt));
    const roles = new Set(original?.blocks.flatMap((block, index) => {
      const next = original.blocks[index + 1];
      return block.type === "heading" && names.has(block.text) && next?.type === "paragraph" ? [next.text] : [];
    }));
    // Preserve introductory and regulatory notes, while names/roles come from
    // editable records rather than duplicated navigation-like source blocks.
    blocks = blocks.filter((block) => block.type === "paragraph" ? !roles.has(block.text) : block.type !== "heading");
  }
  return { path, title: payload.title, sourceUrl: payload.sourceUrl || "", fetchedAt: date, httpStatus: 200, blocks, model: payload.model, presentation: payload.presentation, entries: payload.entries, links: original?.links || [], documents: payload.model?.template === "documents" ? (payload.entries || []).map((entry) => ({ label: entry.title, url: entry.url })) : original?.documents || [], images: payload.image ? [{ url: payload.image, alt: payload.imageAlt }, ...(original?.images.filter((image) => image.url !== payload.image) || [])] : original?.images || [] };
}
export async function draftPreview(path: string, id?: string) {
  if (!id) return undefined;
  if (!await currentUser()) notFound();
  const document = getDocument(id);
  if (!document || document.path !== path) notFound();
  return document.payload;
}
export function mergeCmsNews(original: NewsItem[]): NewsItem[] {
  const map = new Map(original.map((item) => [item.href, item]));
  const additions: NewsItem[] = [];
  for (const row of publishedNews()) {
    if (!row.path.startsWith("/news/detail/")) continue;
    if (!row.payload) { map.delete(row.path); continue; }
    const old = map.get(row.path);
    const item = { title: row.payload.title, href: row.path, image: row.payload.image || old?.image, excerpt: row.payload.summary, date: row.payload.displayDate || old?.date || new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(row.publishedAt || Date.now())) };
    if (old) map.set(row.path, item); else additions.push(item);
  }
  return [...additions.reverse(), ...map.values()];
}
