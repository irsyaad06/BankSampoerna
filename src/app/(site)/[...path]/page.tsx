import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { bankPages, contact, copy, type BankPage, type BankLink } from "../../corporate";
import inventory from "../../data/bank-snapshot.json";
import { ProductTabs } from "../../product-tabs";
import { ContactContent } from "../../contact-content";
import { OfficeMap } from "../../office-map";
import { getSourcePage, localSourceHref, sourceQuality } from "../../source-content";
import { SourceArticle } from "../../source-article";
import { SourceNews } from "../../source-news";
import { cmsPayloadSource, cmsSourcePage, draftPreview, publicCmsPage } from "@/lib/cms/public";
import type { CmsPayload } from "@/lib/cms/types";
import { CategoryHero } from "../../category-hero";
import { CategoryContent } from "../../category-content";
import { AboutPage } from "../../about-page";
import { OpenBankingPage } from "../../open-banking-page";
import { BankProfilePage } from "../../bank-profile-page";
import { InvestorPage } from "../../investor-page";
import { DirectionIcon } from "../../direction-icon";

type Props = { params: Promise<{ path: string[] }>; searchParams: Promise<{ "cms-preview"?: string }> };
type DetailPage = BankPage & { previewPayload?: CmsPayload };
function displayTitle(page: BankPage) {
  if (page.path === "/article/bank-sahabat-sampoerna" && ["bank sahabat sampoerna", "bank sampoerna"].includes(page.title.trim().toLowerCase())) return "Bank Sahabat Sampoerna";
  return page.path === "/hubungan-investor" && ["Bank Sahabat Sampoerna", "Bank Sampoerna", "Ikhtisar Keuangan"].includes(page.title) ? "Hubungan Investor" : page.title;
}
export const dynamicParams = true;
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return [...bankPages.map((page) => ({ path: page.path.slice(1).split("/") })), { path: ["direktori"] }];
}

async function getPage(params: Props["params"], searchParams?: Props["searchParams"]): Promise<DetailPage> {
  const path = "/" + (await params).path.join("/");
  const previewPayload = await draftPreview(path, (await searchParams)?.["cms-preview"]);
  if (previewPayload) return { path, title: previewPayload.title, headings: [], links: [], tables: [], previewPayload };
  const managed = publicCmsPage(path);
  if (managed.managed && !managed.payload) notFound();
  if (managed.payload) return { path, title: managed.payload.title, headings: [], links: [], tables: [] };
  if (path === "/direktori") return { path, title: "Direktori halaman", headings: [], links: bankPages.map((page) => ({ label: page.title, href: page.path })), tables: [] };
  return bankPages.find((entry) => entry.path === path) ?? notFound();
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const page = await getPage(params, searchParams);
  return { title: `${page.previewPayload ? "[Preview draft] " : ""}${displayTitle(page)}`, description: (page.previewPayload || publicCmsPage(page.path).payload)?.seoDescription || undefined, ...(page.previewPayload ? { robots: { index: false, follow: false } } : {}) };
}

export default async function BankDetail({ params, searchParams }: Props) {
  const page = await getPage(params, searchParams);
  const alias = sourceQuality.aliases.find((alias) => alias.path === page.path);
  if (alias) redirect(alias.target);
  const directory = page.path === "/direktori";
  const text = copy[page.path];
  const source = page.previewPayload ? cmsPayloadSource(page.path, page.previewPayload) : cmsSourcePage(page.path) || getSourcePage(page.path);
  const useSource = Boolean(source && page.path !== "/product");
  const knownPaths = new Set(["/", ...bankPages.map((entry) => entry.path)]);
  const category = ["/product", "/sampoerna-digital", "/about"].includes(page.path);
  const categoryContent = source && ["/about", "/sampoerna-digital"].includes(page.path);
  if (page.path === "/about" && source) return <AboutPage source={source} title={page.title} knownPaths={knownPaths} profile={cmsSourcePage("/article/bank-sahabat-sampoerna") || getSourcePage("/article/bank-sahabat-sampoerna")} vision={cmsSourcePage("/article/visi-misi-dan-nilai-perusahaan") || getSourcePage("/article/visi-misi-dan-nilai-perusahaan")} />;
  if (page.path === "/article/open-banking" && source) return <OpenBankingPage source={source} title={page.title} />;
  if (page.path === "/article/bank-sahabat-sampoerna" && source) return <BankProfilePage source={source} title={displayTitle(page)} />;
  if (page.path === "/hubungan-investor" && source) {
    const reports = source.links.flatMap((link) => {
      if (!link.label) return [];
      const path = new URL(link.href).pathname.replace(/\/$/, "");
      const managed = publicCmsPage(path);
      if (managed.managed && !managed.payload) return [];
      const report = cmsSourcePage(path) || getSourcePage(path);
      return report ? [report] : [];
    });
    return <InvestorPage source={source} reports={reports} knownPaths={knownPaths} title={displayTitle(page)} />;
  }
  const relatedLinks = useSource && source ? source.links.filter((link) => !source.documents.some((document) => document.url === link.href) && new URL(link.href).pathname.replace(/\/$/, "") !== page.path).map((link) => {
    const path = new URL(link.href).pathname.replace(/\/$/, "") || "/";
    const target = bankPages.find((entry) => entry.path === path);
    return { label: path === "/news" ? "Semua berita & pengumuman" : target?.title || link.label, href: localSourceHref(link.href, knownPaths) };
  }) : page.links;
  if (page.path === "/news" && source) return <main id="konten" className="shell section bank-detail"><nav className="bank-breadcrumb" aria-label="Jejak navigasi"><Link href="/">Beranda</Link> / <span aria-current="page">Berita & Pengumuman</span></nav><header className="bank-detail-hero"><h1>Selalu ada cerita baru.</h1><p className="bank-intro">Kegiatan, pengumuman, dan perjalanan Bank Sampoerna. Dihimpun dari konten publik bank.</p></header><SourceNews source={source} /></main>;
  if (page.path === "/contact") return <main id="konten" className="shell section bank-detail"><nav className="bank-breadcrumb" aria-label="Jejak navigasi"><Link href="/">Beranda</Link> / <span aria-current="page">Hubungi Kami</span></nav><header className="bank-detail-hero"><h1>Kami siap mendengar.</h1><p className="bank-intro">Pertanyaan, masukan, atau pengaduan. Temukan bantuan melalui kanal resmi Bank Sahabat Sampoerna.</p></header><ContactContent /></main>;
  return <main id="konten" className="shell section bank-detail">
    <nav className="bank-breadcrumb" aria-label="Jejak navigasi"><Link href="/">Beranda</Link> / <span aria-current="page">{page.title}</span></nav>
    {category ? <CategoryHero path={page.path} title={page.title} description={text} /> : <header className="bank-detail-hero"><h1>{page.title}</h1>{!useSource && text?.map((part) => <p className="bank-intro" key={part}>{part}</p>)}</header>}
    {page.path === "/office" && <><div className="bank-panel bank-contact"><h2>Kantor pusat</h2><p>{contact}</p><div className="actions"><a href="tel:1500035">1500 035</a><a href="mailto:info@banksampoerna.com">Email informasi</a><a href="mailto:complainthandling.bss@banksampoerna.com">Email pengaduan</a></div></div><OfficeMap /></>}
    {categoryContent ? <CategoryContent source={source} knownPaths={knownPaths} /> : useSource && source && <SourceArticle source={source} displayTitle={page.title} />}
    {sourceQuality.unavailable.some((entry) => entry.path === page.path) && <div className="source-notice"><p>Informasi rinci belum tersedia dari halaman sumber saat pengambilan data. Kami tidak menampilkan informasi produk atau program yang belum dapat diverifikasi.</p><Link href="/contact">Tanyakan kepada Sahabat <DirectionIcon /></Link></div>}
    {!useSource && page.path !== "/product" && page.headings.length > 0 && <div className="bank-topics" aria-label="Topik halaman">{page.headings.map((heading) => <span key={heading}>{heading}</span>)}</div>}
    {!useSource && page.tables.map((rows, index) => <div className="bank-panel bank-data table-scroll" key={index} tabIndex={0} aria-label={`Tabel data sumber ${index + 1}`}><table><tbody>{rows.map((row, n) => <tr key={n}>{row.map((cell, i) => n === 0 ? <th key={i} scope="col">{cell}</th> : <td key={i}>{cell}</td>)}</tr>)}</tbody></table></div>)}
    {categoryContent ? null : page.path === "/product" && page.groups ? <ProductTabs groups={page.groups} /> : page.groups && Object.keys(page.groups).length > 0 ? Object.entries(page.groups).map(([group, links]) =>
      <section className="bank-group bank-resources" key={group} id={group.toLowerCase().replace(/[^a-z0-9]+/g, "-")}><h2>{group}</h2><Resources links={links ?? []} /></section>
    ) : relatedLinks.length > 0 && <section className="bank-resources"><h2>{directory ? "Halaman yang tersedia" : "Informasi terkait"}</h2><Resources links={relatedLinks} /></section>}
    {directory && <p className="bank-note">{bankPages.length} URL sumber tersedia. {inventory.failed.length} URL belum berhasil dimuat saat pengambilan.</p>}
  </main>;
}

function Resources({ links }: { links: BankLink[] }) {
  return <div className="bank-grid">{links.map((link) => link.href.startsWith("/") ? <Link className="bank-panel bank-card" key={link.href} href={link.href}>{link.label}<span aria-hidden="true"><DirectionIcon direction="right" /></span></Link> : <a className="bank-panel bank-card" key={link.href} href={link.href}>{link.label}<span aria-hidden="true"><DirectionIcon direction="right" /></span></a>)}</div>;
}
