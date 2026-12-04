"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { DirectionIcon } from "./direction-icon";
import { CustomSelect } from "./custom-select";

export function BankSearch({ pages }: { pages: { path: string; title: string; headings: string[] }[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matching = pages.filter((page) => words.every((word) => [page.title, page.path, ...page.headings].join(" ").toLowerCase().includes(word)));
  const featured = ["/product", "/article/tabungan-sampoerna", "/sampoerna-digital", "/office", "/contact"];
  const items = words.length ? matching.slice(0, 12) : featured.flatMap((path) => pages.filter((page) => page.path === path));
  function category(path: string) {
    if (/qris|digital|open-banking|API|virtual-account/.test(path)) return "LAYANAN DIGITAL";
    if (/tabungan|saving|deposito|giro|product/.test(path)) return "PRODUK & LAYANAN";
    if (/contact|office/.test(path)) return "BANTUAN & LOKASI";
    if (/news/.test(path)) return "KABAR SAMPOERNA";
    if (/investor|laporan/.test(path)) return "INFORMASI PERUSAHAAN";
    return "KENALI SAMPOERNA";
  }
  function close() { dialog.current?.close(); }
  return <>
    <button className="search-button" aria-label="Cari di situs" type="button" onClick={() => { dialog.current?.showModal(); input.current?.focus(); }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>
    </button>
    <dialog ref={dialog} className="search-dialog search-refined" aria-labelledby="bank-search-title" onClick={(event) => { if (event.target !== event.currentTarget) return; const box = event.currentTarget.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close(); }}>
      <div className="search-modal-top">
        <div className="search-modal-eyebrow"><span>SELALU ADA JALAN UNTUK MIMPI BESAR.</span></div>
        <div className="dialog-head"><div><h2 id="bank-search-title">Apa yang kamu cari?</h2><p>Temukan solusi untuk langkah berikutnya.</p></div><button type="button" aria-label="Tutup pencarian" onClick={close}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button></div>
        <form className="search-input-wrap" onSubmit={(event) => { event.preventDefault(); results.current?.querySelector<HTMLAnchorElement>("a")?.click(); }}>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></svg>
          <input ref={input} aria-label="Kata kunci" aria-controls="bank-search-results" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "ArrowDown") { event.preventDefault(); results.current?.querySelector<HTMLAnchorElement>("a")?.focus(); } }} placeholder="Tabungan, QRIS, atau apa pun…" autoComplete="off" spellCheck={false} />
          {query ? <button type="button" className="search-clear" aria-label="Hapus pencarian" onClick={() => { setQuery(""); input.current?.focus(); }}>×</button> : <kbd aria-label="Enter"><DirectionIcon direction="enter" /></kbd>}
        </form>
        <div className="search-topic-chips"><span>COBA CARI</span>{["Tabungan", "QRIS", "Pembiayaan"].map((topic) => <button type="button" key={topic} onClick={() => { setQuery(topic); input.current?.focus(); }}>{topic}<span aria-hidden="true"><DirectionIcon /></span></button>)}</div>
      </div>
      <div className="search-result-heading" role="status"><span>{words.length ? "HASIL PENCARIAN" : "MUNGKIN KAMU BUTUHKAN"}</span><span>{words.length ? `${matching.length} hasil${matching.length > 12 ? " · 12 ditampilkan" : ""}` : "PILIHAN SAHABAT"}</span></div>
      <div ref={results} id="bank-search-results" className="results search-result-list" onKeyDown={(event) => {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        const links = Array.from(results.current?.querySelectorAll<HTMLAnchorElement>("a") ?? []);
        const index = links.indexOf(event.target as HTMLAnchorElement);
        if (index < 0) return;
        event.preventDefault();
        if (event.key === "ArrowUp" && index === 0) input.current?.focus();
        else links[(index + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length]?.focus();
      }}>{items.length ? items.map((item) => <Link key={item.path} href={item.path} onClick={close}><span className="search-result-icon" aria-hidden="true">{/office|contact/.test(item.path) ? "⌖" : /digital|qris|API/.test(item.path) ? "⊞" : "◫"}</span><div className="search-result-copy"><span>{category(item.path)}</span><strong>{item.title}</strong></div><span className="search-result-arrow" aria-hidden="true"><DirectionIcon /></span></Link>) : <div className="search-empty"><span aria-hidden="true">⌕</span><h3>Belum ketemu, Sahabat.</h3><p>Coba kata kunci yang lebih singkat, seperti “tabungan” atau “QRIS”. Kami bantu cari jalan lainnya.</p><button type="button" onClick={() => { setQuery(""); input.current?.focus(); }}>Lihat rekomendasi <span aria-hidden="true"><DirectionIcon /></span></button></div>}</div>
      <div className="search-modal-footer"><span><kbd aria-label="Panah atas"><DirectionIcon direction="up" /></kbd><kbd aria-label="Panah bawah"><DirectionIcon direction="down" /></kbd> untuk jelajahi <span className="search-footer-escape"><kbd>esc</kbd> untuk tutup</span></span><Link href="/contact" onClick={close}>Butuh bantuan? <span aria-hidden="true"><DirectionIcon /></span></Link></div>
    </dialog>
  </>;
}

export type ExchangeRate = readonly [string, number, number, number, number];
const numbers = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

export function Exchange({ rates, updatedAt }: { rates: ExchangeRate[]; updatedAt: string }) {
  const [currency, setCurrency] = useState("USD");
  const [market, setMarket] = useState<"tt" | "notes">("tt");
  const [direction, setDirection] = useState<"to-idr" | "from-idr">("to-idr");
  const [amount, setAmount] = useState("1");
  const rate = rates.find(([code]) => code === currency) ?? rates[0];
  if (!rate) return <p className="bank-note">Informasi kurs belum tersedia. Silakan hubungi Bank Sampoerna untuk informasi transaksi valuta asing.</p>;
  const value = Number(amount);
  const buy = market === "tt" ? rate[1] : rate[3];
  const sell = market === "tt" ? rate[2] : rate[4];
  const result = direction === "to-idr" ? value * buy : value / sell;
  return <div className="exchange-grid">
    <div className="bank-panel">
      <div className="exchange-table-heading"><div><span className="exchange-eyebrow">REFERENSI VALUTA ASING</span><h3>Kurs pilihanmu.</h3></div><span className="exchange-snapshot">Snapshot kurs</span></div>
      <div className="table-scroll" tabIndex={0} aria-label="Tabel kurs valuta asing"><table><thead><tr><th rowSpan={2}>Mata uang</th><th colSpan={2}>Transfer (TT)</th><th colSpan={2}>Bank Notes</th></tr><tr><th>Beli</th><th>Jual</th><th>Beli</th><th>Jual</th></tr></thead><tbody>{rates.map(([code, ...values]) => <tr key={code} data-selected={currency === code || undefined}><th scope="row"><span className="exchange-currency">{code}</span></th>{values.map((n,i) => <td key={i}>{numbers.format(n)}</td>)}</tr>)}</tbody></table></div>
      <p className="bank-note">{updatedAt}. Data snapshot, bukan kurs real-time. Kurs beli dan jual dari sisi bank.</p>
    </div>
    <form className="bank-panel calculator" onSubmit={(event) => event.preventDefault()}>
      <div className="exchange-calculator-heading"><span className="exchange-eyebrow">RENCANAKAN TRANSAKSIMU</span><h3>Simulasi kurs</h3><p>Hitung estimasinya, siapkan langkah berikutnya.</p></div>
      <CustomSelect label="Jenis kurs" value={market} onChange={(value) => setMarket(value === "notes" ? "notes" : "tt")} options={[{ value: "tt", label: "Transfer (TT)" }, { value: "notes", label: "Bank Notes" }]} />
      <CustomSelect label="Arah konversi" value={direction} onChange={(value) => setDirection(value === "from-idr" ? "from-idr" : "to-idr")} options={[{ value: "to-idr", label: "Valas ke rupiah" }, { value: "from-idr", label: "Rupiah ke valas" }]} />
      <CustomSelect label="Mata uang" value={currency} onChange={setCurrency} options={rates.map(([code]) => ({ value: code, label: code }))} />
      <label>Jumlah <input type="number" min="0" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
      <output aria-live="polite"><span className="exchange-result-label">ESTIMASI KONVERSI</span><strong>{amount && value >= 0 && Number.isFinite(result) ? `${direction === "to-idr" ? "IDR" : currency} ${numbers.format(result)}` : "Masukkan jumlah yang valid"}</strong><span className="exchange-result-rate">1 {currency} = IDR {numbers.format(direction === "to-idr" ? buy : sell)}</span></output>
      <p className="exchange-disclaimer">Hasil merupakan estimasi berdasarkan snapshot kurs, bukan konfirmasi nilai transaksi.</p>
    </form>
  </div>;
}
