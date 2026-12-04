import Link from "next/link";
import Image from "./skeleton-image";
import { DirectionIcon } from "./direction-icon";
import { NavigationIcon, type NavigationIconName } from "./navigation-icons";
import { localSourceHref, snapshotDate, type SourcePage } from "./source-content";
import { InvestorLibrary, type InvestorDocument } from "./investor-library";
import { SourceArticle } from "./source-article";
import { templateText } from "@/lib/cms/content-models";

const directory: { title: string; description: string; icon: NavigationIconName; labels: string[] }[] = [
  { title: "Kinerja & laporan", description: "Pelajari informasi keuangan bank dan entitas induk.", icon: "investor", labels: ["Ikhtisar Keuangan", "Laporan Tahunan dan Keberlanjutan", "Laporan Keuangan Diaudit", "Laporan Keuangan Entitas Induk"] },
  { title: "Keterbukaan informasi", description: "Akses fakta material dan informasi suku bunga dasar kredit.", icon: "profile", labels: ["Fakta Material", "Suku Bunga Dasar Kredit"] },
  { title: "Publikasi berkala", description: "Telusuri publikasi berdasarkan periode dan jenis laporan.", icon: "news", labels: ["Bulanan", "Kuartalan", "Eksposur Risiko & Modal", "Rasio Likuiditas"] },
];

function collectDocuments(reports: SourcePage[], source: SourcePage): InvestorDocument[] {
  const unique = new Map<string, InvestorDocument>();
  for (const report of reports) {
    const category = source.links.find((link) => new URL(link.href).pathname.replace(/\/$/, "") === report.path)?.label || report.title;
    for (const document of report.documents) {
      const tableDate = report.blocks.flatMap((block) => block.type === "table" ? block.rows : []).find((row) => row.some((cell) => cell.text === document.label))?.[0]?.text;
      const year = (document.label.match(/\b(?:19|20)\d{2}\b/) || tableDate?.match(/\b(?:19|20)\d{2}\b/))?.[0] || "";
      unique.set(document.url, { ...document, year, category: /Sustainability Report/i.test(document.label) ? "Laporan Keberlanjutan" : /Annual Report/i.test(document.label) ? "Laporan Tahunan" : category });
    }
  }
  return [...unique.values()].sort((a, b) => b.year.localeCompare(a.year));
}

export function InvestorPage({ source, reports, knownPaths, title }: { source: SourcePage; reports: SourcePage[]; knownPaths: Set<string>; title: string }) {
  const copy = (key: string, fallback: string) => templateText(source, key, fallback);
  const documents = collectDocuments(reports, source);
  const annualPage = reports.find((report) => report.path === "/hubungan-investor/laporan-tahunan-dan-berkelanjutan");
  const annual = annualPage?.documents.filter((document) => /^Annual Report \d{4}$/i.test(document.label)).sort((a, b) => b.label.localeCompare(a.label))[0];
  const cover = annualPage?.images.find((image) => image.alt === annual?.label);
  const findLink = (label: string) => {
    const link = source.links.find((entry) => entry.label === label);
    return link ? localSourceHref(link.href, knownPaths) : undefined;
  };
  const customBody = source.blocks.some((block) => block.type === "paragraph" || block.type === "table");
  return <main id="konten" className="shell section bank-detail editorial-page investor-page">
    <nav className="bank-breadcrumb" aria-label="Jejak navigasi"><Link href="/">Beranda</Link><span>/</span><span aria-current="page">{title}</span></nav>
    <header className="investor-hero">
      <div className="investor-hero-copy"><span className="editorial-eyebrow"><span />{copy("hero.eyebrow", "HUBUNGAN INVESTOR")}</span><h1>{title}<em>{copy("hero.line1", "Informasi terbuka.")}<br />{copy("hero.line2", "Keputusan terarah.")}</em></h1><p>{copy("hero.description", "Akses laporan keuangan, publikasi, dan keterbukaan informasi Bank Sahabat Sampoerna. Temukan dokumen yang Anda perlukan dalam satu ruang.")}</p><div className="editorial-actions"><a href="#arsip-laporan" className="editorial-button">{copy("hero.cta", "Telusuri arsip laporan")} <DirectionIcon direction="down" /></a><a href="#informasi-investor" className="editorial-text-link">Lihat kategori <DirectionIcon direction="right" /></a></div><span className="investor-hero-note">BERDASARKAN ARSIP SUMBER BANK · BUKAN DATA REAL-TIME</span></div>
      <aside className="investor-featured">{annual ? <><div className="investor-featured-caption"><span className="editorial-eyebrow">LAPORAN TAHUNAN PILIHAN</span><span>ARSIP SUMBER</span></div><div className="investor-report-preview">{cover ? <Image src={cover.url} alt={`Sampul ${annual.label}`} fill preload sizes="(max-width: 760px) 180px, 220px" unoptimized /> : <div className="investor-report-fallback"><NavigationIcon name="news" /><strong>{annual.label}</strong></div>}</div><a href={annual.url} target="_blank" rel="noopener noreferrer"><span><strong>{annual.label}</strong><small>PDF · buka di tab baru</small></span><span className="investor-featured-arrow"><DirectionIcon /></span></a></> : <><NavigationIcon name="news" /><h2>Informasi perusahaan<br /><em>untuk dipelajari.</em></h2><a href="#informasi-investor">Jelajahi kategori laporan <DirectionIcon direction="right" /></a></>}</aside>
    </header>
    <nav className="editorial-jump-nav" aria-label="Bagian Hubungan Investor"><a href="#informasi-investor">01 <span>Kategori informasi</span></a><a href="#arsip-laporan">02 <span>Arsip laporan</span></a><a href="#bantuan-investor">03 <span>Bantuan informasi</span></a></nav>
    {customBody && <SourceArticle source={source} displayTitle={title} />}
    <section id="informasi-investor" className="editorial-section"><div className="editorial-section-heading"><div><span className="editorial-eyebrow">KATEGORI INFORMASI</span><h2>Temukan yang relevan.<br /><em>Pelajari lebih dalam.</em></h2></div><p>Pilih jenis informasi untuk membuka halaman lengkap beserta rincian dan dokumen sumbernya.</p></div><div className="investor-directory">{directory.map((group) => <section key={group.title}><span className="editorial-icon"><NavigationIcon name={group.icon} /></span><h3>{group.title}</h3><p>{group.description}</p><div>{group.labels.map((label) => {
      const href = findLink(label);
      return href && <Link href={href} key={label}>{label}<DirectionIcon /></Link>;
    })}</div></section>)}</div></section>
    <section className="editorial-section" id="arsip-laporan"><div className="editorial-section-heading"><div><span className="editorial-eyebrow">PUSAT DOKUMEN</span><h2>{copy("archive.line1", "Arsip yang tertata.")}<br /><em>{copy("archive.line2", "Lebih mudah ditemukan.")}</em></h2></div><p>Cari berdasarkan nama, jenis laporan, atau tahun. Dokumen dibuka langsung dari sumber bank di tab baru.</p></div><InvestorLibrary documents={documents} /></section>
    <section className="investor-help editorial-section" id="bantuan-investor"><div><span className="editorial-eyebrow">BANTUAN INFORMASI</span><h2>Butuh arahan<br /><em>untuk langkah berikutnya?</em></h2></div><div><p>Hubungi Bank Sampoerna untuk pertanyaan mengenai informasi perusahaan dan dokumen yang Anda perlukan.</p><Link className="editorial-button" href="/contact">Hubungi kami <DirectionIcon /></Link></div></section>
    <p className="editorial-source-note">Arsip berdasarkan konten publik Bank Sampoerna, diambil {snapshotDate(source)}. Tahun mengikuti label atau tanggal dokumen sumber. Kunjungi sumber bank untuk memastikan publikasi terkini.</p>
  </main>;
}
