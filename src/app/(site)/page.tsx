import Link from "next/link";
import { DirectionIcon } from "../direction-icon";
import { Exchange } from "../bank-tools";
import { CampaignHero, ProductExplorer } from "../campaign";
import { HomeNews } from "../home-news";
import { LandingIcon } from "../landing-icons";
import { getExchangeSnapshot } from "../exchange-data";
import { publishedCampaigns } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

export default function Home() {
  const exchange = getExchangeSnapshot();
  return <main id="konten" className="campaign-home refined-home">
    <CampaignHero campaigns={publishedCampaigns()} />
    <nav className="quick-access shell" aria-label="Layanan pilihan">
      <Link href="/product"><span className="quick-icon"><LandingIcon name="wallet" /></span><span>Produk & layanan<small>Simpanan dan pembiayaan</small></span><span className="quick-arrow"><DirectionIcon /></span></Link>
      <Link href="/sampoerna-digital"><span className="quick-icon"><LandingIcon name="digital" /></span><span>Perbankan digital<small>Transaksi dan integrasi</small></span><span className="quick-arrow"><DirectionIcon /></span></Link>
      <Link href="/#kurs"><span className="quick-icon"><LandingIcon name="exchange" /></span><span>Kurs valuta asing<small>Informasi dan simulasi</small></span><span className="quick-arrow"><DirectionIcon /></span></Link>
      <Link href="/office"><span className="quick-icon"><LandingIcon name="building" /></span><span>Jaringan kantor<small>Temukan lokasi terdekat</small></span><span className="quick-arrow"><DirectionIcon /></span></Link>
    </nav>
    <div className="shell bank-trust-strip"><div><LandingIcon name="shield" /><p>Bank Sahabat Sampoerna berizin dan diawasi oleh <strong>Otoritas Jasa Keuangan dan Bank Indonesia.</strong></p></div><div className="trust-lps"><span>LPS</span><p>Peserta penjaminan LPS.<small>Penjaminan simpanan mengikuti syarat dan ketentuan LPS.</small></p></div></div>
    <section className="shell campaign-section" id="pilihan">
      <div className="section-kicker"><span>SOLUSI PERBANKAN</span><span>DISESUAIKAN DENGAN KEBUTUHAN ANDA.</span></div>
      <div className="editorial-heading"><h2>Setiap kebutuhan.<br /><span>Solusi yang berarti.</span></h2><p>Kelola transaksi hari ini dan rencanakan kebutuhan berikutnya. Pilih solusi untuk pribadi, usaha, atau korporasi Anda.</p></div>
      <ProductExplorer />
    </section>
    <section className="digital-story">
      <div className="shell digital-layout">
        <div className="digital-copy"><p className="mono-label">SAMPOERNA DIGITAL</p><h2>Perbankan yang<br />terhubung dengan<br /><span>langkah Anda.</span></h2><p>Solusi transaksi dan integrasi perbankan untuk mendukung kebutuhan finansial serta operasional bisnis.</p><div className="digital-service-links"><Link href="/article/qris-smm"><span>QRIS untuk merchant<small>Penerimaan pembayaran digital</small></span><span aria-hidden="true"><DirectionIcon /></span></Link><Link href="/institusi-keuangan-dan-korporasi/virtual-account-fund-transfer-host-to-host"><span>Virtual Account & Host to Host<small>Pengelolaan transaksi bisnis</small></span><span aria-hidden="true"><DirectionIcon /></span></Link><Link href="/article/open-banking"><span>Open Banking<small>Integrasi layanan melalui API</small></span><span aria-hidden="true"><DirectionIcon /></span></Link></div><Link href="/sampoerna-digital" className="campaign-button light">Jelajahi layanan digital <span><DirectionIcon /></span></Link></div>
        <div className="digital-visual">
          <div className="digital-orbit orbit-one" /><div className="digital-orbit orbit-two" />
          <div className="digital-note"><span className="status-dot" />PERSONAL. BISNIS. TERHUBUNG.</div>
          <div className="phone-mockup" aria-label="Ilustrasi layanan digital, bukan tampilan aplikasi sebenarnya">
            <div className="phone-top"><span>9:41</span><span>● ▰</span></div><div className="phone-island" />
            <div className="phone-brand">sampoerna<span>mobile banking</span></div>
            <div className="phone-greeting">Selamat datang, Sahabat <span><DirectionIcon /></span></div>
            <div className="phone-balance"><span>PERSONAL BANKING</span><strong>Kelola hari ini.<br />Rencanakan esok.</strong><div className="phone-card-mark">s.</div></div>
            <div className="phone-shortcuts"><div><b><DirectionIcon /></b>Transfer</div><div><b>⊞</b>Bayar</div><div><b>＋</b>Top up</div></div>
            <div className="phone-promo"><span>BANK SAHABAT SAMPOERNA</span><strong>Satu akses.<br />Beragam kebutuhan.</strong><span>Kenali layanan perbankan <DirectionIcon direction="right" /></span></div>
            <div className="phone-bottom">⌂<span>◫</span><b>⊞</b><span>▤</span>☰</div>
          </div>
          <span className="visual-caption">ILUSTRASI PENGALAMAN DIGITAL</span>
        </div>
      </div>
    </section>
    <HomeNews />
    <section className="exchange-section" id="kurs"><div className="shell campaign-section"><div className="section-kicker"><span>INFORMASI KURS</span><span>TRANSPARAN UNTUK PERENCANAAN ANDA.</span></div><div className="editorial-heading"><h2>Informasi yang jelas.<br /><span>Keputusan yang terarah.</span></h2><p>Kurs valuta asing dan simulasi konversi berdasarkan data sumber bank. Bukan kurs transaksi real-time.</p></div><Exchange rates={exchange.rates} updatedAt={exchange.updatedAt} /></div></section>
    <section className="shell campaign-section bank-care-section"><div className="bank-security-panel"><span className="care-icon"><LandingIcon name="shield" /></span><p className="mono-label">KEAMANAN BERTRANSAKSI</p><h2>Kenali risikonya.<br />Jaga data Anda.</h2><p>Jangan pernah membagikan PIN, OTP, atau kata sandi. Waspadai tautan dan pihak yang mengatasnamakan bank.</p><Link href="/privacy-policy">Pelajari kebijakan privasi <span aria-hidden="true"><DirectionIcon /></span></Link></div><div className="bank-help-panel"><p className="mono-label">KAMI SIAP MENDENGAR</p><h2>Bantuan yang<br /><span>lebih personal.</span></h2><p>Temukan informasi produk, sampaikan pertanyaan, atau ajukan pengaduan melalui kanal bank.</p><a className="help-phone" href="tel:1500035"><LandingIcon name="phone" /><span><small>PHONE BANKING</small>1500 035</span><span aria-hidden="true"><DirectionIcon /></span></a><div className="help-links"><Link href="/contact">Kontak & pengaduan <DirectionIcon /></Link><Link href="/office">Jaringan kantor <DirectionIcon /></Link></div></div></section>
    <section className="closing-band"><div className="shell closing-section"><div><span className="mono-label">SAHABAT DI SETIAP LANGKAH.</span><h2>Mari rencanakan<br /><span>langkah berikutnya.</span></h2><p>Temukan solusi perbankan yang sesuai dengan kebutuhan Anda.</p></div><Link className="campaign-button dark" href="/contact">Bicarakan kebutuhan Anda <span><DirectionIcon /></span></Link></div></section>
  </main>;
}
