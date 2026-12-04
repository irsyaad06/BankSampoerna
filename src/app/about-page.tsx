import Link from "next/link";
import { DirectionIcon } from "./direction-icon";
import Image from "./skeleton-image";
import { NavigationIcon, type NavigationIconName } from "./navigation-icons";
import { localSourceHref, snapshotDate, type SourcePage } from "./source-content";
import { SourceArticle } from "./source-article";
import { templateText } from "@/lib/cms/content-models";

const topicGroups: { id: string; title: string; description: string; icon: NavigationIconName; labels: string[] }[] = [
  { id: "tata-kelola", title: "Orang & tata kelola", description: "Kenali kepemimpinan, kepemilikan, dan tata kelola perusahaan.", icon: "profile", labels: ["Manajemen", "Pemegang Saham", "Laporan Tata Kelola Perusahaan"] },
  { id: "cerita", title: "Cerita & kontribusi", description: "Ikuti kabar, kegiatan, dan kepedulian Bank Sampoerna.", icon: "news", labels: ["Berita", "Siaran Pers", "Kepedulian Sosial"] },
  { id: "ekosistem", title: "Bersama membangun", description: "Jelajahi kemitraan, penghargaan, dan kesempatan berkarier.", icon: "financing", labels: ["Mitra", "Penghargaan", "Karir"] },
];
const history = [
  { match: "27 September 1990", year: "1990", title: "Awal perjalanan", text: "Didirikan pada 27 September 1990 dengan nama PT Dipo Internasional Bank." },
  { match: "9 September 1991", year: "1991", title: "Mulai melayani", text: "Mulai beroperasi secara komersial pada 9 September 1991." },
  { match: "Mei 2011", year: "2011", title: "Babak baru", text: "Proses akuisisi oleh PT Sampoerna Investama diselesaikan pada Mei 2011." },
  { match: "22 Februari 2012", year: "2012", title: "Identitas Sahabat", text: "Perubahan nama menjadi PT Bank Sahabat Sampoerna mendapat persetujuan Bank Indonesia." },
];

export function AboutPage({ source, profile, vision, knownPaths, title }: { source: SourcePage; profile?: SourcePage; vision?: SourcePage; knownPaths: Set<string>; title: string }) {
  const copy = (key: string, fallback: string) => templateText(source, key, fallback);
  const findLink = (label: string) => {
    const link = source.links.find((entry) => entry.label === label);
    return link ? localSourceHref(link.href, knownPaths) : undefined;
  };
  const visionBlock = vision?.blocks[1];
  const visionText = visionBlock?.type === "paragraph" ? visionBlock.text : undefined;
  const profileText = profile?.blocks.flatMap((block) => "text" in block ? [block.text] : []).join(" ") || "";
  const milestones = history.filter((item) => profileText.includes(item.match));
  const hasCustomBody = source.blocks.some((block) => block.type === "paragraph" || block.type === "table");
  return <main id="konten" className="shell section bank-detail editorial-page about-page">
    <nav className="bank-breadcrumb" aria-label="Jejak navigasi"><Link href="/">Beranda</Link><span>/</span><span aria-current="page">{title}</span></nav>
    <header className="about-hero">
      <div className="about-hero-copy"><span className="editorial-eyebrow"><span />{copy("hero.eyebrow", "TENTANG BANK SAHABAT SAMPOERNA")}</span><h1>{title}<em>{copy("hero.line1", "Bertumbuh bersama.")}<br />{copy("hero.line2", "Berarti bagi sesama.")}</em></h1><p>{copy("hero.description", "Kenali perjalanan, orang-orang, dan komitmen di balik Bank Sahabat Sampoerna. Berawal dari kepercayaan, melangkah untuk membuka lebih banyak kesempatan.")}</p><a className="editorial-button" href="#profil">{copy("hero.cta", "Kenali lebih dekat")} <span aria-hidden="true"><DirectionIcon direction="down" /></span></a><div className="about-hero-caption"><span className="about-caption-line" />SAHABAT DI SETIAP LANGKAH.</div></div>
      <figure className="about-hero-photo"><Image src={copy("hero.image", "/campaign-business.jpg")} alt={copy("hero.imageAlt", "Ilustrasi interaksi pelaku usaha dan pelanggan")} fill preload sizes="(max-width: 760px) 100vw, 45vw" /><figcaption><span>KEPERCAYAAN MEMBUKA KESEMPATAN.</span><strong>Usaha hari ini.<br /><em>Peluang untuk esok.</em></strong><small>Foto ilustrasi</small></figcaption></figure>
    </header>
    <nav className="editorial-jump-nav" aria-label="Bagian Tentang Bank"><a href="#profil">01 <span>Profil & filosofi</span></a><a href="#perjalanan">02 <span>Perjalanan kami</span></a><a href="#jelajahi-bank">03 <span>Kenali perusahaan</span></a></nav>

    {hasCustomBody ? <SourceArticle source={source} displayTitle={title} /> : <>
      <section className="about-profile editorial-section" id="profil">
        <div className="about-philosophy"><span className="editorial-eyebrow">FILOSOFI TIGA TANGAN</span><div className="about-brand-mark"><Image src="/smb-icon.png" alt="Lambang Bank Sahabat Sampoerna" width={148} height={148} /></div><h2>Saling percaya.<br /><em>Saling menguatkan.</em></h2><div className="about-philosophy-parties"><span>Bank Sampoerna</span><span>Nasabah penyimpan dana</span><span>Nasabah penerima kredit</span></div></div>
        <div className="about-profile-copy"><span className="editorial-eyebrow">PROFIL & ARAH PERUSAHAAN</span><h2>{copy("profile.line1", "Kepercayaan yang")}<br /><em>{copy("profile.line2", "menghubungkan kita.")}</em></h2><p>{copy("profile.description", "Simbol tiga tangan pada identitas Bank Sampoerna merepresentasikan sinergi yang harmonis antara bank, nasabah yang mempercayakan dananya, dan nasabah yang menerima penyaluran kredit.")}</p>{visionText && <blockquote><span>VISI KAMI</span><p>{visionText}</p></blockquote>}<div className="about-profile-links">{[{ label: "Bank Sahabat Sampoerna", text: "Baca profil lengkap" }, { label: "Visi Misi dan Nilai Perusahaan", text: "Visi, misi & nilai perusahaan" }].map((item) => {
          const href = findLink(item.label);
          return href && <Link href={href} key={item.label}>{item.text}<span aria-hidden="true"><DirectionIcon /></span></Link>;
        })}</div></div>
      </section>
      {milestones.length > 0 && <section className="about-history editorial-section" id="perjalanan"><div className="editorial-section-heading"><div><span className="editorial-eyebrow">PERJALANAN KAMI</span><h2>{copy("history.line1", "Setiap langkah")}<br /><em>{copy("history.line2", "membawa arti.")}</em></h2></div>{findLink("Peristiwa Penting") && <Link className="editorial-text-link" href={findLink("Peristiwa Penting")!}>Seluruh peristiwa penting <span aria-hidden="true"><DirectionIcon /></span></Link>}</div><ol className="about-timeline">{milestones.map((item) => <li key={item.year}><span className="about-timeline-year">{item.year}</span><span className="about-timeline-dot" aria-hidden="true" /><h3>{item.title}</h3><p>{item.text}</p></li>)}</ol></section>}
      <section className="editorial-section about-directory" id="jelajahi-bank"><div className="editorial-section-heading"><div><span className="editorial-eyebrow">KENALI PERUSAHAAN</span><h2>{copy("directory.line1", "Di balik setiap layanan,")}<br /><em>{copy("directory.line2", "ada komitmen bersama.")}</em></h2></div><p>Temukan informasi perusahaan melalui topik yang ingin Anda kenali lebih dalam.</p></div><div className="about-directory-grid">{topicGroups.map((group) => <section key={group.id} id={group.id}><span className="editorial-icon"><NavigationIcon name={group.icon} /></span><h3>{group.title}</h3><p>{group.description}</p><div>{group.labels.map((label) => {
          const href = findLink(label);
          return href && <Link key={label} href={href}>{label === "Karir" ? "Karier" : label}<span aria-hidden="true"><DirectionIcon /></span></Link>;
        })}</div></section>)}</div></section>
    </>}
    <section className="about-contact"><div><span className="editorial-eyebrow">MARI TERHUBUNG</span><h2>Langkah berikutnya,<br /><em>bersama Sahabat.</em></h2></div><div><p>Temukan layanan yang sesuai atau hubungi kami untuk informasi lebih lanjut.</p><div className="editorial-actions"><Link className="editorial-button" href="/contact">Hubungi kami <span aria-hidden="true"><DirectionIcon /></span></Link><Link className="editorial-text-link" href="/office">Temukan kantor <span aria-hidden="true"><DirectionIcon /></span></Link></div></div></section>
    <p className="editorial-source-note">Profil dan informasi perusahaan berdasarkan sumber Bank Sampoerna, diambil {snapshotDate(source)}. Website ini merupakan prototipe, bukan situs resmi bank.</p>
  </main>;
}
