import Link from "next/link";
import Image from "./skeleton-image";
import { DirectionIcon } from "./direction-icon";
import { NavigationIcon } from "./navigation-icons";
import { snapshotDate, type SourceBlock, type SourcePage } from "./source-content";
import { templateText } from "@/lib/cms/content-models";
import { ContentBlocks } from "./content-blocks";

type ProfileSection = { id: string; title: string; period: string; blocks: SourceBlock[] };

function profileSections(source: SourcePage) {
  const sections: ProfileSection[] = [];
  let current: ProfileSection = { id: "identitas", title: "Simbol identitas", period: "FILOSOFI PERUSAHAAN", blocks: [] };
  for (const [index, block] of source.blocks.entries()) {
    const text = "text" in block ? block.text : "";
    let next: Omit<ProfileSection, "blocks"> | undefined;
    if (index === 1) next = { id: "awal-perjalanan", title: "Awal perjalanan bank", period: "1990–1991" };
    else if (index === 3) next = { id: "perkembangan", title: "Bertumbuh melalui perubahan", period: "1996–2011" };
    else if (index === 9) next = { id: "nama-bank", title: text, period: "2011–2012" };
    if (next) {
      if (current.blocks.length) sections.push(current);
      current = { ...next, blocks: [] };
    }
    if (index === 9) continue;
    current.blocks.push(block);
  }
  if (current.blocks.length) sections.push(current);
  return sections;
}

function ProfileBlock({ block }: { block: SourceBlock }) {
  if (block.type === "paragraph") return <p>{block.text.replace(/^Simbol identitas Simbol identitas /, "Simbol identitas ")}</p>;
  if (block.type === "heading") return <h3>{block.text}</h3>;
  if (block.type === "image" || block.type === "quote") return <ContentBlocks blocks={[block]} />;
  if (block.type === "list") {
    const List = block.ordered ? "ol" : "ul";
    return <List>{block.items.map((item, index) => <li key={index}>{item}</li>)}</List>;
  }
  if (block.type === "table") return <div className="source-table-wrap" tabIndex={0} role="region" aria-label="Data profil bank"><table><tbody>{block.rows.map((row, index) => <tr key={index}>{row.map((cell, i) => cell.header ? <th key={i} colSpan={cell.colSpan} rowSpan={cell.rowSpan}>{cell.text}</th> : <td key={i} colSpan={cell.colSpan} rowSpan={cell.rowSpan}>{cell.text}</td>)}</tr>)}</tbody></table></div>;
}

export function BankProfilePage({ source, title }: { source: SourcePage; title: string }) {
  const sections = profileSections(source);
  const copy = (key: string, fallback: string) => templateText(source, key, fallback);
  return <main id="konten" className="shell section bank-detail editorial-page bank-profile-page">
    <nav className="bank-breadcrumb" aria-label="Jejak navigasi"><Link href="/">Beranda</Link><span>/</span><Link href="/about">Tentang Kami</Link><span>/</span><span aria-current="page">Profil Bank</span></nav>
    <header className="profile-hero">
      <div><span className="editorial-eyebrow"><span />{copy("hero.eyebrow", "PROFIL PERUSAHAAN")}</span><h1>{title}<em>{copy("hero.line1", "Kepercayaan yang")}<br />{copy("hero.line2", "menggerakkan peluang.")}</em></h1><p>{copy("hero.description", "Kenali identitas dan perjalanan Bank Sahabat Sampoerna, dari awal pendirian hingga perubahan nama yang menjadi bagian dari sejarah perusahaan.")}</p><a className="editorial-button" href="#profil-lengkap">{copy("hero.cta", "Baca perjalanan kami")} <DirectionIcon direction="down" /></a></div>
      <figure className="profile-identity-art"><div className="profile-emblem"><Image src="/smb-icon.png" alt="Lambang Bank Sahabat Sampoerna" width={160} height={160} preload /></div><figcaption><span>FILOSOFI TIGA TANGAN</span><strong>Sinergi yang harmonis.<br /><em>Kepercayaan yang tumbuh.</em></strong></figcaption></figure>
    </header>
    <div className="profile-reading-layout editorial-section" id="profil-lengkap">
      <aside className="profile-reading-sidebar"><nav aria-label="Daftar isi profil bank"><span className="editorial-eyebrow">DALAM HALAMAN INI</span>{sections.map((section, index) => <a href={`#${section.id}`} key={section.id}><span>{String(index + 1).padStart(2, "0")}</span>{section.title}<DirectionIcon direction="down" /></a>)}</nav><div className="profile-source-meta"><NavigationIcon name="profile" /><strong>Profil resmi perusahaan</strong><p>Disusun dari konten publik Bank Sampoerna.</p><span>Snapshot sumber<br />{snapshotDate(source)}</span></div></aside>
      <article className="profile-reading-body">{sections.map((section) => <section id={section.id} className="profile-chapter" key={section.id}><span className="editorial-eyebrow">{section.period}</span><h2>{section.title}</h2>{section.blocks.map((block, index) => <ProfileBlock block={block} key={index} />)}</section>)}</article>
    </div>
    <section className="profile-next editorial-section"><div className="editorial-section-heading"><div><span className="editorial-eyebrow">KENALI LEBIH DALAM</span><h2>Satu perjalanan.<br /><em>Banyak hal untuk dikenal.</em></h2></div></div><div className="profile-next-grid">{[
      { href: "/article/visi-misi-dan-nilai-perusahaan", label: "Visi, misi & nilai", text: "Arah dan prinsip yang menjadi pedoman perusahaan." },
      { href: "/article/peristiwa-penting", label: "Peristiwa penting", text: "Lanjutkan menelusuri langkah dan perkembangan bank." },
      { href: "/hubungan-investor", label: "Hubungan Investor", text: "Akses laporan, publikasi, dan informasi perusahaan." },
    ].map((item) => <Link href={item.href} key={item.href}><h3>{item.label}</h3><p>{item.text}</p><span className="profile-next-arrow"><DirectionIcon /></span></Link>)}</div></section>
    <p className="editorial-source-note">Informasi profil mengikuti sumber Bank Sampoerna, diambil {snapshotDate(source)}. Rujukan akta dan persetujuan hukum dipertahankan dari sumber. Website ini merupakan prototipe.</p>
  </main>;
}
