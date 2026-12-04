import Link from "next/link";
import { DirectionIcon } from "./direction-icon";
import { NavigationIcon, type NavigationIconName } from "./navigation-icons";
import { localSourceHref, type SourcePage } from "./source-content";
import { SourceArticle } from "./source-article";

const icons: NavigationIconName[] = ["profile", "financing", "investor", "transfer", "news", "program", "api", "savings", "profile"];

/** Turn source navigation into real sections instead of rendering its menu as an article/gallery. */
export function CategoryContent({ source, knownPaths }: { source: SourcePage; knownPaths: Set<string> }) {
  const sections: { title: string; paragraphs: string[]; items: string[] }[] = [];
  for (const block of source.blocks) {
    if (block.type === "heading") sections.push({ title: block.text, paragraphs: [], items: [] });
    else if (block.type === "paragraph") sections.at(-1)?.paragraphs.push(block.text);
    else if (block.type === "list") sections.at(-1)?.items.push(...block.items);
    else return <SourceArticle source={source} />;
  }
  if (!sections.length) return <SourceArticle source={source} />;
  const digital = source.path === "/sampoerna-digital";
  return <section className="category-content" aria-labelledby="category-content-title">
    <div className="category-section-heading"><div><span className="category-section-kicker">{digital ? "EKOSISTEM DIGITAL" : "TENTANG SAHABAT"}</span><h2 id="category-content-title">{digital ? <>Solusi cerdas.<br /><em>Bisnis tanpa batas.</em></> : <>Lebih dekat dengan kami.<br /><em>Lebih yakin melangkah.</em></>}</h2></div><p>{digital ? "Temukan layanan yang menghubungkan operasional bisnis, pembayaran, dan kebutuhan perbankanmu." : "Jelajahi profil, perjalanan, dan orang-orang di balik Bank Sahabat Sampoerna."}</p></div>
    <div className="category-topic-grid">{sections.map((section, index) => {
      const labels = section.items.length ? section.items : [section.title];
      const links = labels.flatMap((label) => {
        const match = source.links.find((link) => link.label === label || link.label.startsWith(`${label} `));
        return match ? [{ label, href: localSourceHref(match.href, knownPaths) }] : [];
      });
      return <section className="category-topic-card" key={`${section.title}-${index}`}>
        <div className="category-card-top"><span className="category-card-icon"><NavigationIcon name={digital ? (index > 2 ? "qris" : "api") : icons[index % icons.length]} /></span><span>{String(index + 1).padStart(2, "0")}</span></div>
        <h3>{section.title}</h3>
        {section.paragraphs.map((text) => <p key={text}>{text}</p>)}
        <div className="category-card-links">{links.map((link) => <Link key={link.href} href={link.href}><span>{digital ? "Jelajahi layanan" : link.label}</span><span aria-hidden="true"><DirectionIcon /></span></Link>)}</div>
      </section>;
    })}</div>
    <div className="category-help"><div><span className="category-section-kicker">SELALU ADA SAHABAT</span><h3>Mari temukan langkah berikutnya.</h3></div><Link href="/contact">Bicara dengan kami <span aria-hidden="true"><DirectionIcon /></span></Link></div>
  </section>;
}
