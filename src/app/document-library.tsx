"use client";

import { useState } from "react";
import { DirectionIcon } from "./direction-icon";
import { NavigationIcon } from "./navigation-icons";

const PAGE_SIZE = 8;

export function DocumentLibrary({ documents }: { documents: { label: string; url: string }[] }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const filtered = documents.filter((document) => document.label.toLowerCase().includes(query.trim().toLowerCase()));
  const pages = Math.ceil(filtered.length / PAGE_SIZE);
  return <div className="document-library">
    {documents.length > PAGE_SIZE && <label className="document-search"><span>Cari nama dokumen atau tahun</span><input type="search" placeholder="Contoh: 2025, laporan, ringkasan…" value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }} /></label>}
    <p className="document-count" role="status">{filtered.length} dokumen tersedia</p>
    <div className="document-library-grid">{filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((document) => <a key={document.url} href={document.url} target="_blank" rel="noopener noreferrer"><span className="source-document-icon" aria-hidden="true"><NavigationIcon name="news" /></span><span>{document.label || "Dokumen Bank Sampoerna"}<small>Dokumen sumber · dibuka di tab baru</small></span><span aria-hidden="true"><DirectionIcon /></span></a>)}</div>
    {!filtered.length && <p className="document-no-results">Tidak ada dokumen yang cocok. Coba nama atau tahun lain.</p>}
    {pages > 1 && <nav className="news-pagination" aria-label="Halaman dokumen"><button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}><DirectionIcon direction="left" /> Sebelumnya</button><span>Halaman {page + 1} dari {pages}</span><button type="button" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Berikutnya <DirectionIcon direction="right" /></button></nav>}
  </div>;
}
