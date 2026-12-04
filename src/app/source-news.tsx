import { bankPages } from "./corporate";
import { localSourceHref, type SourcePage } from "./source-content";
import { NewsArchive, type NewsItem } from "./news-archive";
import { mergeCmsNews } from "@/lib/cms/public";

export function getSourceNewsItems(source: SourcePage): NewsItem[] {
  const known = new Set(bankPages.map((page) => page.path));
  const items: NewsItem[] = source.links.filter((link) => /\/news\/detail\//.test(link.href)).map((link) => {
    const image = source.images.find((image) => image.alt && link.label.startsWith(image.alt));
    const path = new URL(link.href).pathname;
    const title = image?.alt || bankPages.find((page) => page.path === path)?.title || link.label.split(/\b\d{1,2}\s+\w+\s+20\d{2}\b/)[0].trim();
    const headingIndex = source.blocks.findIndex((block) => block.type === "heading" && block.text === title);
    const following = source.blocks[headingIndex + 1];
    const date = link.label.match(/\b\d{1,2}\s+[A-Za-z]+\s+20\d{2}\b/)?.[0] ?? "";
    return { title, href: localSourceHref(link.href, known), image: image?.url, date, excerpt: headingIndex >= 0 && following?.type === "paragraph" ? following.text : "" };
  });
  return mergeCmsNews(items);
}

export function SourceNews({ source }: { source: SourcePage }) {
  return <NewsArchive items={getSourceNewsItems(source)} />;
}
