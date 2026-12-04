import Link from "next/link";
import { DirectionIcon } from "./direction-icon";
import Image from "./skeleton-image";
import { NavigationIcon, type NavigationIconName } from "./navigation-icons";
import { SourceArticle } from "./source-article";
import { snapshotDate, type SourcePage } from "./source-content";
import { templateText } from "@/lib/cms/content-models";

const capabilities: { title: string; icon: NavigationIconName; label: string }[] = [
  { title: "Pembukaan Rekening Tabungan BSS", icon: "profile", label: "ONBOARDING" },
  { title: "Penautan Rekening", icon: "api", label: "KONEKTIVITAS" },
  { title: "Virtual Account", icon: "savings", label: "PENERIMAAN DANA" },
  { title: "Transfer Dana", icon: "transfer", label: "TRANSAKSI" },
  { title: "Pembayaran QRIS", icon: "qris", label: "PEMBAYARAN" },
  { title: "Informasi Saldo dan Mutasi Rekening", icon: "news", label: "INFORMASI REKENING" },
];
const benefits = ["Pembukaan Rekening Secara Online", "Fleksibel", "Aman dan Handal", "Dukungan Integrasi"];

function descriptionAfter(source: SourcePage, label: string) {
  const index = source.blocks.findIndex((block) => "text" in block && block.text.trim() === label);
  const next = index >= 0 ? source.blocks[index + 1] : undefined;
  return next?.type === "paragraph" ? next.text : undefined;
}

function listAfter(source: SourcePage, label: string) {
  const index = source.blocks.findIndex((block) => "text" in block && block.text.trim() === label);
  const next = index >= 0 ? source.blocks[index + 1] : undefined;
  return next?.type === "list" ? next.items : [];
}

export function OpenBankingPage({ source, title }: { source: SourcePage; title: string }) {
  const copy = (key: string, fallback: string) => templateText(source, key, fallback);
  const partnership = source.links.find((link) => link.label === "Open API Partnership");
  const services = capabilities.flatMap((service, index) => {
    const description = copy(`services.${index}.description`, descriptionAfter(source, service.title) || "");
    return description ? [{ ...service, title: copy(`services.${index}.title`, service.title), description }] : [];
  });
  const advantages = benefits.flatMap((title, index) => {
    const description = copy(`benefits.${index}.description`, descriptionAfter(source, title) || "");
    return description ? [{ title: copy(`benefits.${index}.title`, title), description }] : [];
  });
  return <main id="konten" className="shell section bank-detail editorial-page open-banking-page">
    <nav className="bank-breadcrumb" aria-label="Jejak navigasi"><Link href="/">Beranda</Link><span>/</span><Link href="/sampoerna-digital">Sampoerna Digital</Link><span>/</span><span aria-current="page">{title}</span></nav>
    <header className="ob-hero">
      <div className="ob-hero-copy">
        <span className="editorial-eyebrow"><span />{copy("hero.eyebrow", "SAMPOERNA DIGITAL / OPEN BANKING")}</span>
        <h1>{title}<em>{copy("hero.line1", "Lebih terhubung.")}<br />{copy("hero.line2", "Lebih banyak peluang.")}</em></h1>
        <p>{copy("hero.description", "Integrasikan layanan perbankan di aplikasi Anda. Beri kemudahan bagi pelanggan untuk bertransaksi dan mengelola keuangan, dalam pengalaman yang Anda bangun.")}</p>
        <div className="editorial-actions">
          {partnership && <a className="editorial-button" href={partnership.href} target="_blank" rel="noopener noreferrer">{copy("hero.cta", "Jajaki kemitraan")} <span aria-hidden="true"><DirectionIcon /></span><span className="editorial-sr-only"> (tab baru)</span></a>}
          <a className="editorial-text-link" href="#kapabilitas">Jelajahi kapabilitas <span aria-hidden="true"><DirectionIcon direction="down" /></span></a>
        </div>
        <span className="ob-hero-footnote">UNTUK MITRA BISNIS & PENGEMBANG APLIKASI</span>
      </div>
      <figure className="ob-integration">
        <Image src="/campaign-digital-workspace.jpg" alt="" fill preload sizes="(max-width: 760px) 100vw, 45vw" className="ob-integration-photo" />
        <div className="ob-diagram">
          <span className="ob-diagram-label">SATU EKOSISTEM. SALING TERHUBUNG.</span>
          <div className="ob-partner-node"><span className="ob-node-icon"><NavigationIcon name="api" /></span><span><small>APLIKASI MITRA</small><strong>Pengalaman pelanggan Anda</strong></span></div>
          <div className="ob-connector"><span>Integrasi API</span></div>
          <div className="ob-bank-node"><Image src="/logo_bs.png" alt="Bank Sahabat Sampoerna" width={170} height={57} /><span>Infrastruktur perbankan</span></div>
          <div className="ob-service-branches" aria-hidden="true"><span /><span /><span /></div>
          <div className="ob-service-nodes">{[{ label: "Rekening", icon: "savings" }, { label: "Transfer", icon: "transfer" }, { label: "QRIS", icon: "qris" }].map((service) => <div key={service.label}><NavigationIcon name={service.icon as NavigationIconName} /><span>{service.label}</span></div>)}</div>
        </div>
        <figcaption>ILUSTRASI HUBUNGAN LAYANAN · BUKAN KONEKSI LIVE</figcaption>
      </figure>
    </header>

    <nav className="editorial-jump-nav" aria-label="Bagian Open Banking"><a href="#kapabilitas">01 <span>Kapabilitas API</span></a><a href="#keunggulan">02 <span>Keuntungan</span></a><a href="#kemitraan">03 <span>Model kemitraan</span></a><a href="#mulai">04 <span>Mulai kerja sama</span></a></nav>

    {services.length ? <>
      <section className="editorial-section" id="kapabilitas">
        <div className="editorial-section-heading"><div><span className="editorial-eyebrow">KAPABILITAS API</span><h2>Perbankan yang hadir<br /><em>di aplikasi Anda.</em></h2></div><p>Pilih kapabilitas yang relevan untuk kebutuhan pelanggan dan operasional bisnis Anda.</p></div>
        <div className="ob-capability-grid">{services.map((service, index) => <article className="ob-capability" key={service.title}>
          <div className="ob-capability-top"><span className="editorial-icon"><NavigationIcon name={service.icon} /></span><span>{String(index + 1).padStart(2, "0")}</span></div>
          <span className="ob-capability-label">{service.label}</span><h3>{service.title}</h3><p>{service.description}</p>
        </article>)}</div>
      </section>
      {advantages.length > 0 && <section className="ob-advantages editorial-section" id="keunggulan"><div className="editorial-section-heading"><div><span className="editorial-eyebrow">DIRANCANG UNTUK KOLABORASI</span><h2>Anda membangun pengalaman.<br /><em>Kami mendukung perbankannya.</em></h2></div></div><div className="ob-advantages-grid">{advantages.map((benefit, index) => <article key={benefit.title}><span>0{index + 1}</span><h3>{benefit.title}</h3><p>{benefit.description}</p></article>)}</div></section>}
      <section className="editorial-section" id="kemitraan">
        <div className="editorial-section-heading"><div><span className="editorial-eyebrow">MODEL KEMITRAAN</span><h2>Peran yang jelas.<br /><em>Tujuan yang sejalan.</em></h2></div><p>{descriptionAfter(source, "Tentang Kerja Sama")}</p></div>
        <div className="ob-partnership-grid">{[{ title: "Bank Sampoerna", label: "INFRASTRUKTUR & OPERASIONAL", items: listAfter(source, "Kami menyediakan:"), icon: "profile" }, { title: "Mitra bisnis", label: "APLIKASI & PELANGGAN", items: listAfter(source, "Anda Fokus:"), icon: "api" }].map((party) => <article key={party.title}><span className="editorial-icon"><NavigationIcon name={party.icon as NavigationIconName} /></span><span className="editorial-eyebrow">{party.label}</span><h3>{party.title}</h3><ul>{party.items.map((item) => <li key={item}><DirectionIcon />{item}</li>)}</ul></article>)}</div>
      </section>
    </> : <SourceArticle source={source} displayTitle={title} />}

    <section className="ob-contact editorial-section" id="mulai">
      <div><span className="editorial-eyebrow">LANGKAH BERIKUTNYA</span><h2>Mari bangun<br /><em>peluang bersama.</em></h2><p>Diskusikan kebutuhan integrasi Anda dengan tim Bank Sampoerna atau ajukan kerja sama melalui portal kemitraan.</p><div className="editorial-actions">{partnership && <a className="editorial-button" href={partnership.href} target="_blank" rel="noopener noreferrer">Open API Partnership <span aria-hidden="true"><DirectionIcon /></span><span className="editorial-sr-only"> (tab baru)</span></a>}<a className="editorial-text-link" href="mailto:bpd.digital@banksampoerna.com">Email tim kemitraan <span aria-hidden="true"><DirectionIcon /></span></a></div></div>
      <div className="ob-document-card"><span className="editorial-icon"><NavigationIcon name="news" /></span><span className="editorial-eyebrow">PELAJARI SEBELUM BERMITRA</span><h3>Informasi produk<br />& layanan.</h3><p>Pelajari ringkasan informasi Consumer API Open Banking sebelum melanjutkan diskusi.</p>{source.documents.map((document) => <a href={document.url} target="_blank" rel="noopener noreferrer" key={document.url}><span>{document.label}<small>PDF · buka di tab baru</small></span><span aria-hidden="true"><DirectionIcon /></span></a>)}</div>
    </section>
    <p className="editorial-source-note">Informasi berdasarkan sumber Bank Sampoerna, diambil {snapshotDate(source)}. Ketersediaan dan ketentuan integrasi mengikuti proses kerja sama bank.</p>
  </main>;
}
