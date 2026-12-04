"use client";

import Image from "./skeleton-image";
import { DirectionIcon } from "./direction-icon";
import Link from "next/link";
import { useState } from "react";

export type NewsItem = { title: string; href: string; image?: string; date: string; excerpt: string };
const PAGE_SIZE = 9;

export function NewsArchive({ items }: { items: NewsItem[] }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const filtered = items.filter((item) => `${item.title} ${item.excerpt}`.toLowerCase().includes(query.trim().toLowerCase()));
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const visible = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  return <section className="news-archive" aria-label="Berita dan pengumuman">
    <div className="news-archive-toolbar"><div><span className="mono-label">KABAR DARI SUMBER BANK</span><h2>Cerita yang terus bergerak.</h2></div><label><span>Cari berita</span><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }} placeholder="Topik, produk, atau kegiatan…" type="search" /></label></div>
    <p className="news-result-count" role="status">{filtered.length} berita & pengumuman{query && ` untuk “${query}”`}</p>
    <div className="news-archive-grid">{visible.map((item) => <Link key={item.href} className="news-archive-card" href={item.href}><div className="news-archive-image">{item.image ? <Image src={item.image} alt={item.title} fill sizes="(max-width: 760px) 100vw, 33vw" unoptimized /> : <span className="news-photo-placeholder" aria-hidden="true">s.</span>}<span className="news-card-arrow" aria-hidden="true"><DirectionIcon /></span></div><div className="news-archive-copy"><span className="mono-label">{item.date || "KABAR SAMPOERNA"}</span><h3>{item.title}</h3>{item.excerpt && <p>{item.excerpt}</p>}</div></Link>)}</div>
    {!visible.length && <div className="news-empty"><h3>Belum ada berita yang cocok.</h3><p>Coba topik yang lebih singkat atau lihat semua kabar.</p><button type="button" onClick={() => { setQuery(""); setPage(0); }}>Lihat semua berita <DirectionIcon /></button></div>}
    {totalPages > 1 && <nav className="news-pagination" aria-label="Halaman berita"><button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}><DirectionIcon direction="left" /> Sebelumnya</button><span>Halaman {page + 1} dari {totalPages}</span><button type="button" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}>Berikutnya <DirectionIcon direction="right" /></button></nav>}
  </section>;
}
