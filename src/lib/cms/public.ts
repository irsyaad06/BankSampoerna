import { getSourcePage, type SourcePage } from "@/app/source-content";
import { getPublicRow, publishedNews } from "./store";
import type { NewsItem } from "@/app/news-archive";

export const publicCmsPage = getPublicRow;
export function cmsSourcePage(path: string): SourcePage | undefined {
  const row = getPublicRow(path);
  if (!row.payload) return undefined;
  const original = getSourcePage(path);
  return { path, title: row.payload.title, sourceUrl: row.payload.sourceUrl || "", fetchedAt: row.publishedAt || row.updatedAt, httpStatus: 200, blocks: row.payload.blocks, links: original?.links || [], documents: original?.documents || [], images: row.payload.image ? [{ url: row.payload.image, alt: row.payload.imageAlt }, ...(original?.images.filter((image) => image.url !== row.payload!.image) || [])] : original?.images || [] };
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
