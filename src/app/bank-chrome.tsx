import Image from "./skeleton-image";
import { DirectionIcon } from "./direction-icon";
import Link from "next/link";
import { BankSearch } from "./bank-tools";
import { BankNavigation } from "./bank-navigation";
import { HeaderFrame } from "./header-frame";
import { bankNav, bankPages, bankingChannels, contact, regulatory } from "./corporate";

export function BankHeader() {
  return <>
    <a className="skip" href="#konten">Lewati ke konten</a>
    <HeaderFrame>
      <div className="bank-utility"><nav className="shell" aria-label="Tautan layanan">
        <span className="header-tagline">SAHABAT DI SETIAP LANGKAH.</span>
        <Link href="/hubungan-investor">Hubungan Investor</Link>
        <Link href="/office">Jaringan Kantor</Link>
        <Link href="/contact">Hubungi Kami <DirectionIcon /></Link>
        <span className="language-label">ID <span>/ EN</span></span>
      </nav></div>
      <div className="shell header-inner bank-header">
        <Link className="brand" href="/" aria-label="Bank Sahabat Sampoerna, beranda"><Image src="/logo_bs.png" alt="Bank Sahabat Sampoerna" width={154} height={52} priority /></Link>
        <BankNavigation channels={bankingChannels}><BankSearch pages={bankPages.map(({ path, title, headings }) => ({ path, title, headings }))} /></BankNavigation>
      </div>
    </HeaderFrame>
  </>;
}

export function BankFooter() {
  return <footer className="bank-footer"><div className="shell">
    <div className="footer-masthead"><Link href="/" className="footer-brand" aria-label="Bank Sahabat Sampoerna, beranda"><Image src="/logo_bs.png" alt="Bank Sahabat Sampoerna" width={184} height={62} /></Link><p>Lebih dari bank.<br />Sahabat untuk bertumbuh.</p></div>
    <div className="footer-inner">
      <div><h2>PT Bank Sahabat Sampoerna</h2><p>{contact}</p><a className="footer-phone" href="tel:1500035">1500 035</a><a href="mailto:info@banksampoerna.com">info@banksampoerna.com</a></div>
      <nav aria-label="Navigasi footer">{bankNav.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}<Link href="/direktori">Direktori halaman</Link></nav>
    </div>
    <div className="footer-legal"><p>{regulatory}</p><div><Link href="/term-and-condition">Syarat & Ketentuan</Link><Link href="/privacy-policy">Kebijakan Privasi</Link></div></div>
    <div className="prototype-note"><span>© 2026 Bank Sahabat Sampoerna — Konsep desain.</span><span>PROTOTIPE · Bukan situs resmi. Informasi produk mengikuti sumber dan ketentuan bank.</span></div>
  </div></footer>;
}
