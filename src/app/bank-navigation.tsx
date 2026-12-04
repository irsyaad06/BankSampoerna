"use client";

import Link from "next/link";
import { DirectionIcon } from "./direction-icon";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { NavigationIcon, type NavigationIconName } from "./navigation-icons";

type NavLink = { label: string; href: string };
const groups: { title: string; href: string; links: (NavLink & { icon: NavigationIconName })[] }[] = [
  { title: "Produk & Layanan", href: "/product", links: [
    { label: "Tabungan, giro & deposito", href: "/product#konsumer", icon: "savings" },
    { label: "Pembiayaan usaha", href: "/product#pembiayaan", icon: "financing" },
    { label: "Program spesial", href: "/product#program-spesial", icon: "program" },
  ] },
  { title: "Sampoerna Digital", href: "/sampoerna-digital", links: [
    { label: "Open Banking", href: "/article/open-banking", icon: "api" },
    { label: "QRIS Merchant", href: "/article/qris-smm", icon: "qris" },
    { label: "Virtual Account & Host to Host", href: "/institusi-keuangan-dan-korporasi/virtual-account-fund-transfer-host-to-host", icon: "transfer" },
  ] },
  { title: "Tentang Bank", href: "/about", links: [
    { label: "Profil Bank", href: "/article/bank-sahabat-sampoerna", icon: "profile" },
    { label: "Berita & pengumuman", href: "/news", icon: "news" },
    { label: "Hubungan Investor", href: "/hubungan-investor", icon: "investor" },
  ] },
];

function Chevron() {
  return <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m4 6 4 4 4-4" /></svg>;
}

export function BankNavigation({ children, channels }: { children: ReactNode; channels: NavLink[] }) {
  const pathname = usePathname();
  const region = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    function outside(event: PointerEvent) {
      if (!region.current?.contains(event.target as Node)) setOpen(null);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  function closeMenus() {
    setOpen(null);
  }

  return <div className="bank-navigation" ref={region} onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) closeMenus();
  }} onKeyDown={(event) => {
    if (event.key !== "Escape") return;
    const menu = event.target instanceof Element && event.target.closest("[data-open]");
    if (menu) {
      closeMenus();
      menu.querySelector<HTMLButtonElement>(".bank-menu-trigger")?.focus();
    }
  }}>
    <nav className="bank-desktop-nav" aria-label="Navigasi utama">
      {groups.map((group, index) => <div key={group.href} className="bank-nav-group" data-open={open === group.href || undefined}>
        <button type="button" className="bank-menu-trigger" aria-expanded={open === group.href} aria-controls={`nav-group-${index}`} onClick={() => setOpen(open === group.href ? null : group.href)} data-current={pathname === group.href || group.links.some((link) => link.href === pathname) || undefined}>{group.title}<Chevron /></button>
        <div id={`nav-group-${index}`} className="bank-nav-dropdown" hidden={open !== group.href}>
          <Link className="bank-nav-overview" href={group.href} onClick={closeMenus}>Jelajahi {group.title} <span aria-hidden="true"><DirectionIcon direction="right" /></span></Link>
           {group.links.map((link) => <Link key={link.href} href={link.href} onClick={closeMenus}><span className="dropdown-item-icon" aria-hidden="true"><NavigationIcon name={link.icon} /></span><span>{link.label}</span><span className="dropdown-item-arrow" aria-hidden="true"><DirectionIcon /></span></Link>)}
        </div>
      </div>)}
    </nav>
    <div className="bank-nav-actions">
      {children}
      <div className="bank-nav-group bank-ebanking" data-open={open === "banking" || undefined}>
        <button type="button" className="bank-menu-trigger button primary" aria-expanded={open === "banking"} aria-controls="banking-dropdown" onClick={() => setOpen(open === "banking" ? null : "banking")}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>E-Banking<Chevron /></button>
        <div id="banking-dropdown" className="bank-nav-dropdown" hidden={open !== "banking"}><div className="dropdown-intro"><span>RUANG DIGITALMU</span><strong>Selamat datang, Sahabat.</strong><p>Pilih layanan untuk melanjutkan.</p></div>{channels.map((item) => <a key={item.href} href={item.href} onClick={closeMenus}>{item.label} <span className="dropdown-item-arrow" aria-hidden="true"><DirectionIcon /></span></a>)}<p className="dropdown-security">Jangan bagikan PIN atau kode OTP.</p></div>
      </div>
      <div className="bank-nav-group bank-mobile-menu" data-open={open === "mobile" || undefined}>
        <button type="button" className="bank-menu-trigger mobile-menu-trigger" aria-label="Buka menu" aria-expanded={open === "mobile"} aria-controls="mobile-dropdown" onClick={() => setOpen(open === "mobile" ? null : "mobile")}><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg></button>
        <nav id="mobile-dropdown" className="bank-nav-dropdown" aria-label="Navigasi seluler" hidden={open !== "mobile"}>
          {groups.map((group) => <Link key={group.href} href={group.href} onClick={closeMenus}>{group.title}</Link>)}
          <Link href="/hubungan-investor" onClick={closeMenus}>Hubungan Investor</Link>
          <Link href="/office" onClick={closeMenus}>Jaringan Kantor</Link>
          <Link href="/contact" onClick={closeMenus}>Hubungi Kami</Link>
        </nav>
      </div>
    </div>
  </div>;
}
