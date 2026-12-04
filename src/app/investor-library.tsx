"use client";

import { useState } from "react";
import { CustomSelect } from "./custom-select";
import { DirectionIcon } from "./direction-icon";
import { NavigationIcon } from "./navigation-icons";

export type InvestorDocument = { label: string; url: string; category: string; year: string };
const PAGE_SIZE = 8;

export function InvestorLibrary({ documents }: { documents: InvestorDocument[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [year, setYear] = useState("all");
  const [page, setPage] = useState(0);
  const categories = [...new Set(documents.map((document) => document.category))];
  const years = [...new Set(documents.map((document) => document.year).filter(Boolean))].sort().reverse();
  const words = query.toLocaleLowerCase("id-ID").trim().split(/\s+/).filter(Boolean);
  const filtered = documents.filter((document) => (category === "all" || document.category === category) && (year === "all" || document.year === year) && words.every((word) => `${document.label} ${document.category} ${document.year}`.toLocaleLowerCase("id-ID").includes(word)));
  const pages = Math.ceil(filtered.length / PAGE_SIZE);
  function clear() { setQuery(""); setCategory("all"); setYear("all"); setPage(0); }
  return <div className="investor-library">
    <div className="investor-library-filters">
      <label className="investor-search"><span>Cari dokumen</span><div><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></svg><input type="search" value={query} placeholder="Nama laporan, periode, atau tahun…" aria-controls="investor-document-results" onChange={(event) => { setQuery(event.target.value); setPage(0); }} /></div></label>
      <CustomSelect label="Jenis laporan" value={category} onChange={(value) => { setCategory(value); setPage(0); }} options={[{ value: "all", label: "Semua jenis" }, ...categories.map((value) => ({ value, label: value }))]} />
      <CustomSelect label="Tahun" value={year} onChange={(value) => { setYear(value); setPage(0); }} options={[{ value: "all", label: "Semua tahun" }, ...years.map((value) => ({ value, label: value }))]} />
    </div>
    <div className="investor-results-heading"><p role="status">{filtered.length} dokumen{query || category !== "all" || year !== "all" ? " ditemukan" : " dalam arsip sumber"}</p><span>TAUTAN DOKUMEN RESMI</span></div>
    <div id="investor-document-results" className="investor-document-results">{filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((document) => <a href={document.url} target="_blank" rel="noopener noreferrer" className="investor-document-row" key={document.url}><span className="investor-document-symbol"><NavigationIcon name="news" /></span><span className="investor-document-copy"><span>{document.category}{document.year ? ` / ${document.year}` : ""}</span><strong>{document.label}</strong><small>PDF · buka di tab baru</small></span><span className="investor-document-action"><DirectionIcon /></span></a>)}</div>
    {!filtered.length && <div className="investor-empty"><NavigationIcon name="news" /><h3>Dokumennya belum ditemukan.</h3><p>Coba nama yang lebih singkat atau gunakan tahun dan jenis laporan lainnya.</p><button type="button" onClick={clear}>Reset pencarian <DirectionIcon direction="right" /></button></div>}
    {pages > 1 && <nav className="investor-pagination" aria-label="Halaman arsip investor"><button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}><DirectionIcon direction="left" /> Sebelumnya</button><span>{page + 1} / {pages}</span><button type="button" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Berikutnya <DirectionIcon direction="right" /></button></nav>}
  </div>;
}
