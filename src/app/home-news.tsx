import Image from "./skeleton-image";
import { DirectionIcon } from "./direction-icon";
import Link from "next/link";
import { getSourcePage } from "./source-content";
import { getSourceNewsItems } from "./source-news";

export function HomeNews() {
  const source = getSourcePage("/news");
  const [featured, second, third] = source ? getSourceNewsItems(source) : [];
  if (!featured) return <section className="shell campaign-section"><h2>Kabar Bank Sampoerna</h2><Link className="underlined-link" href="/news">Semua kabar & cerita <DirectionIcon /></Link></section>;
  return <section className="shell campaign-section stories-section home-source-news">
    <div className="section-kicker"><span>KABAR SAMPOERNA</span><span>INFORMASI & PERKEMBANGAN BANK.</span></div>
    <div className="editorial-heading"><h2>Lebih dekat dengan<br /><span>perjalanan kami.</span></h2><Link className="underlined-link" href="/news">Semua berita & pengumuman <span><DirectionIcon /></span></Link></div>
    <div className="story-grid">
      <Link className="story-feature" href={featured.href}><div className="story-photo">{featured.image && <Image src={featured.image} alt={featured.title} fill sizes="(max-width: 760px) 100vw, 60vw" unoptimized />}<span className="story-tag">KABAR SAMPOERNA</span><span className="story-round-arrow" aria-hidden="true"><DirectionIcon /></span></div><div className="story-caption"><h3>{featured.title}</h3><span>{featured.date}</span></div></Link>
      <div className="story-side">{second && <Link className="story-text-card" href={second.href}><span className="mono-label">{second.date}</span><h3>{second.title}</h3><p>{second.excerpt}</p><span className="story-link">Baca ceritanya <span aria-hidden="true"><DirectionIcon /></span></span></Link>}{third && <Link className="story-news" href={third.href}><span className="mono-label">{third.date}</span><h3>{third.title}</h3><span>Baca berita <span aria-hidden="true"><DirectionIcon /></span></span></Link>}</div>
    </div>
  </section>;
}
