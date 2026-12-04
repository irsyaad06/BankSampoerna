"use client";

import Image from "./skeleton-image";
import { DirectionIcon } from "./direction-icon";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LandingIcon } from "./landing-icons";
import { defaultCampaigns } from "@/lib/cms/default-campaigns";
import type { HeroCampaign } from "@/lib/cms/types";

const CAMPAIGN_DURATION = 2500;

export function CampaignHero({ campaigns = defaultCampaigns }: { campaigns?: HeroCampaign[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const progress = useRef<HTMLDivElement>(null);
  const elapsed = useRef(0);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  const autoplay = campaigns.length > 1 && !paused && !reducedMotion;
  useEffect(() => {
    elapsed.current = 0;
    progress.current?.style.setProperty("--campaign-progress", "0");
    progress.current?.setAttribute("aria-valuenow", "0");
  }, [active]);
  useEffect(() => {
    if (!autoplay) return;
    let frame = 0;
    let previous: number | null = null;
    function tick(now: number) {
      if (!document.hidden && previous !== null) elapsed.current += now - previous;
      previous = document.hidden ? null : now;
      const fraction = Math.min(elapsed.current / CAMPAIGN_DURATION, 1);
      progress.current?.style.setProperty("--campaign-progress", String(fraction));
      progress.current?.setAttribute("aria-valuenow", String(Math.round(fraction * 100)));
      if (fraction >= 1) {
        setActive((current) => (current + 1) % campaigns.length);
        return;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [autoplay, active, campaigns.length]);
  const campaign = campaigns[active % campaigns.length];
  if (!campaign) return null;
  return <section className="campaign-hero" aria-roledescription="carousel" aria-label="Kampanye Bank Sampoerna">
    <div className="shell hero-topline"><span><i /> SAHABAT DI SETIAP LANGKAH.</span><span>PERSONAL · BISNIS · DIGITAL</span></div>
    <div className="shell hero-grid">
      <div className="hero-editorial" aria-live={autoplay ? "off" : "polite"}>
        <p key={`label-${active}`} className="mono-label hero-kicker-motion">{campaign.label}</p>
        <h1 key={`title-${active}`} aria-label={campaign.title.join(" ")}>{campaign.title.map((line, index) => <span key={index} className="hero-title-line" aria-hidden="true"><span className="hero-title-text">{line}</span></span>)}</h1>
        <p key={`description-${active}`} className="hero-description">{campaign.description}</p>
        <div className="hero-actions"><Link className="campaign-button dark" href={campaign.href}>{campaign.cta}<span aria-hidden="true"><DirectionIcon /></span></Link><Link className="campaign-button hero-about-button" href="/about">Tentang kami <span aria-hidden="true"><DirectionIcon /></span></Link></div>
      </div>
      <div className={`hero-visual campaign-${active}`}>
        {campaigns.map((slide, index) => <Image key={slide.image} src={slide.image} alt={slide.alt} fill preload={index === 0} loading={index === 0 ? undefined : "eager"} className={`hero-slide-photo${index === active ? " is-active" : ""}`} aria-hidden={index !== active} sizes="(max-width: 760px) 100vw, (max-width: 1492px) calc(100vw - 112px), 1380px" />)}
        <div className="hero-image-shade" /><div className="hero-photo-top"><span key={active} className="hero-tag-motion">{campaign.tag}</span></div>
        <div key={`caption-${active}`} className="hero-photo-caption"><span>{campaign.caption}</span><strong>{campaign.captionBold}</strong></div>
        <div className="hero-photo-footer"><span>SAMPOERNA / UNTUKMU</span><span><DirectionIcon /></span></div>
        <div className="hero-progress-caption"><span>{autoplay ? "KAMPANYE BERIKUTNYA" : "KAMPANYE DIJEDA"}</span><span>{autoplay ? "2,5 DETIK" : "Ⅱ"}</span></div>
        <div ref={progress} className="hero-campaign-progress" role="progressbar" aria-label="Waktu menuju kampanye berikutnya" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}><span /></div>
      </div>
      <div className="hero-controls-dock campaign-arrows" role="group" aria-label="Kontrol kampanye">
        <button type="button" onClick={() => { if (paused || reducedMotion) { setPaused(false); setReducedMotion(false); } else setPaused(true); }} aria-label={paused || reducedMotion ? "Putar kampanye otomatis" : "Jeda kampanye otomatis"}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paused || reducedMotion ? <path d="m9 5 11 7-11 7z" /> : <path d="M9 5v14M15 5v14" />}</svg></button>
        <button type="button" onClick={() => setActive((active + campaigns.length - 1) % campaigns.length)} aria-label="Kampanye sebelumnya"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12H4m6-6-6 6 6 6" /></svg></button>
        <button type="button" onClick={() => setActive((active + 1) % campaigns.length)} aria-label="Kampanye berikutnya"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg></button>
      </div>
    </div>
    <div className="shell campaign-controls"><div className="campaign-pagination"><span className="current-number">0{active + 1}</span><div className="campaign-dots">{campaigns.map((item, index) => <button key={item.label} type="button" onClick={() => setActive(index)} className={index === active ? "active" : ""} aria-label={`Tampilkan kampanye ${index + 1}: ${item.label}`} aria-pressed={active === index} />)}</div><span>0{campaigns.length}</span></div><span className="campaign-control-caption">SETIAP LANGKAH, PUNYA CERITA.</span></div>
  </section>;
}

const digitalArtwork = <svg width="120" height="145" viewBox="0 0 100 120" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="23" y="8" width="54" height="104" rx="10" /><path d="M41 17h18M46 103h8" /><rect x="32" y="33" width="36" height="27" rx="4" /><path d="M39 47h22M50 41v12M34 74h12m-12 8h27" /></svg>;

const products = {
  personal: [
    { number: "01", category: "TABUNGAN & TRANSAKSI", title: "Tabungan\nSampoerna", body: "Tabungan untuk transaksi sehari-hari dengan fasilitas kartu debit, mobile banking, dan internet banking.", href: "/article/tabungan-sampoerna", cta: "Kenali Tabungan Sampoerna", style: "saving", art: "card", tags: ["Transaksi harian", "Kartu debit"] },
    { number: "02", category: "SIMPANAN INDIVIDU", title: "High Yield\nSaving Personal", body: "Pilihan tabungan dengan bunga berjenjang dan kemudahan bertransaksi melalui mobile serta internet banking.", href: "/article/high-yield-saving-personal", cta: "Pelajari manfaat produk", style: "financing", art: <DirectionIcon />, tags: ["Bunga berjenjang", "Mobile banking"] },
    { number: "03", category: "SIMPANAN BERJANGKA", title: "Deposito\nSampoerna", body: "Rencanakan kebutuhan finansial dengan simpanan berjangka. Pelajari pilihan tenor, suku bunga, dan ketentuannya.", href: "/article/deposito", cta: "Jelajahi pilihan deposito", style: "connected", art: <LandingIcon name="building" />, tags: ["Simpanan berjangka", "Pilihan tenor"] },
  ],
  business: [
    { number: "01", category: "PEMBIAYAAN USAHA", title: "ProBiz &\npembiayaan usaha", body: "Jelajahi pilihan pembiayaan untuk modal kerja dan pengembangan usaha, sesuai kebutuhan serta ketentuan bank.", href: "/product#pembiayaan", cta: "Temukan solusi pembiayaan", style: "financing", art: <DirectionIcon />, tags: ["Modal kerja", "Pengembangan usaha"] },
    { number: "02", category: "TRANSAKSI KORPORASI", title: "Virtual Account\n& Host to Host", body: "Solusi penerimaan dan transfer dana untuk mendukung transaksi serta operasional bisnis melalui integrasi API.", href: "/institusi-keuangan-dan-korporasi/virtual-account-fund-transfer-host-to-host", cta: "Kenali transaksi korporasi", style: "saving", art: <LandingIcon name="exchange" />, tags: ["Penerimaan dana", "Integrasi API"] },
    { number: "03", category: "EKOSISTEM DIGITAL", title: "QRIS &\nOpen Banking", body: "Hubungkan pembayaran merchant dan layanan perbankan dengan kebutuhan ekosistem bisnis Anda.", href: "/sampoerna-digital", cta: "Jelajahi layanan digital", style: "connected", art: digitalArtwork, tags: ["Pembayaran merchant", "Open Banking"] },
  ],
};

export function ProductExplorer() {
  const [audience, setAudience] = useState<"personal" | "business">("personal");
  return <>
    <div className="product-filter" role="group" aria-label="Pilih kebutuhan perbankan">
      <button type="button" aria-pressed={audience === "personal"} onClick={() => setAudience("personal")}>Personal <span aria-hidden="true"><DirectionIcon /></span></button>
      <button type="button" aria-pressed={audience === "business"} onClick={() => setAudience("business")}>Bisnis & Korporasi <span aria-hidden="true"><DirectionIcon /></span></button>
      <Link href="/product">Semua produk & layanan <span><DirectionIcon /></span></Link>
    </div>
    <div className="campaign-product-grid" aria-live="polite">{products[audience].map((product) => <Link key={product.category} href={product.href} className={`campaign-product ${product.style}`}>
      <div className="product-card-top"><span>{product.category}</span><span>{product.number}</span></div>
      <div className="product-art" aria-hidden="true">{product.art === "card" ? <div className="mini-bank-card"><span>BANK SAHABAT SAMPOERNA</span><strong>s.</strong><div>ILUSTRASI KARTU<span>DEBIT</span></div></div> : <span>{product.art}</span>}</div>
      <div className="product-card-copy"><h3>{product.title}</h3><p>{product.body}</p><ul className="product-benefits">{product.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul><div className="product-cta">{product.cta}<span aria-hidden="true"><DirectionIcon /></span></div></div>
    </Link>)}</div>
    <p className="product-terms">Manfaat, biaya, suku bunga, dan persyaratan mengikuti ketentuan masing-masing produk. Pelajari informasi produk sebelum mengambil keputusan.</p>
  </>;
}
