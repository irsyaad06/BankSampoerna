import collected from "./data/crawled-content.json";
import quality from "./data/crawl-quality.json";
import type { CmsEntry, ContentBlock, ContentModel } from "@/lib/cms/types";

export type SourceCell = { text: string; header: boolean; colSpan: number; rowSpan: number };
export type SourceBlock = ContentBlock;
export type SourcePage = {
  path: string;
  title: string;
  sourceUrl: string;
  fetchedAt: string;
  httpStatus: number;
  blocks: SourceBlock[];
  links: { label: string; href: string }[];
  images: { url: string; alt: string }[];
  documents: { label: string; url: string }[];
  model?: ContentModel;
  presentation?: Record<string, string>;
  entries?: CmsEntry[];
};

function safeUrl(value: string) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password;
  } catch { return false; }
}
export const sourcePages: SourcePage[] = (collected as SourcePage[]).map((page) => ({
  ...page,
  links: page.links.filter((link) => safeUrl(link.href) && !/\/setting\/|\/backend\//.test(link.href)),
  images: page.images.filter((image) => safeUrl(image.url)),
  documents: page.documents.filter((document) => safeUrl(document.url)),
}));
export const sourceQuality = quality as { collected: number; integrated: number; aliases: { path: string; target: string; reason: string }[]; unavailable: { path: string; title: string; reason: string }[] };
const index = new Map(sourcePages.map((page) => [page.path, page]));
export function getSourcePage(path: string) { return index.get(path); }

export function sourceTitle(page: SourcePage) {
  if (page.title && !/^Bank (Sahabat )?Sampoerna$/i.test(page.title)) return page.title;
  const heading = page.blocks.find((block) => block.type === "heading");
  return heading && "text" in heading ? heading.text : page.path.split("/").at(-1)?.replace(/-/g, " ") ?? page.title;
}

export function localSourceHref(href: string, knownPaths: Set<string>) {
  try {
    const url = new URL(href);
    const path = url.pathname.replace(/\/$/, "") || "/";
    return ["banksampoerna.com", "www.banksampoerna.com"].includes(url.hostname) && knownPaths.has(path) ? path + url.search + url.hash : href;
  } catch { return href; }
}

export function snapshotDate(page: SourcePage) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(page.fetchedAt));
}
