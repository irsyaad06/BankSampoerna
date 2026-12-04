"use client";
import Link from "next/link";
import { DirectionIcon } from "../../direction-icon";
import { useState } from "react";
import { CustomSelect } from "@/app/custom-select";
import { type CmsAudit, type CmsUser, roleLabels } from "@/lib/cms/types";
import { CmsIcon } from "./icons";
import { actionLabels, cmsDate, CmsEmpty, CmsPageHeading } from "./ui";

export function AuditList({ events, integrity, user }: { events: CmsAudit[]; integrity: boolean; user: CmsUser }) {
  const [query, setQuery] = useState(""), [action, setAction] = useState("all"), [page, setPage] = useState(0);
  const filtered = events.filter((event) => (action === "all" || event.action === action) && `${event.actorName} ${event.title} ${event.note}`.toLowerCase().includes(query.toLowerCase()));
  const pages = Math.ceil(filtered.length / 15);
  return <>
    <CmsPageHeading eyebrow="AUDIT & ACCOUNTABILITY" title="Setiap perubahan, tercatat." description="Telusuri aktivitas, keputusan editorial, dan identitas penanggung jawab di workspace." />
    <div className={`cms-integrity-banner ${integrity ? "" : "is-invalid"}`}><CmsIcon name="shield" size={20} /><div><strong>{integrity ? "Rantai hash audit aplikasi terverifikasi." : "Integritas audit perlu diperiksa."}</strong><p>Log tersimpan append-only melalui aplikasi. Ini bukan penyimpanan WORM atau jaminan ketahanan terhadap administrator database.</p></div>{user.role === "admin" && <Link className="cms-button cms-secondary" href="/api/cms/audit/export" download prefetch={false}><CmsIcon name="external" size={15} />Ekspor CSV</Link>}</div>
    <section className="cms-card">
      <div className="cms-audit-toolbar"><label className="cms-search-field"><CmsIcon name="search" size={17} /><input aria-label="Cari jejak audit" value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }} placeholder="Cari aktor, konten, atau catatan…" /></label><CustomSelect label="Jenis aktivitas" value={action} onChange={(value) => { setAction(value); setPage(0); }} options={[{ value: "all", label: "Semua aktivitas" }, ...Object.entries(actionLabels).map(([value, label]) => ({ value, label }))]} /></div>
      {filtered.length ? <div className="cms-table-wrap"><table className="cms-table cms-audit-table"><thead><tr><th>Aktivitas & konten</th><th>Penanggung jawab</th><th>Waktu</th><th>Integritas</th></tr></thead><tbody>{filtered.slice(page * 15, (page + 1) * 15).map((event) => <tr key={event.id}><td><strong>{actionLabels[event.action] || event.action}</strong><span>{event.title}</span><small>{event.note}</small></td><td><strong>{event.actorName}</strong><small>{roleLabels[event.actorRole as keyof typeof roleLabels] || event.actorRole}</small></td><td className="cms-date-cell">{cmsDate(event.createdAt, true)} WIB</td><td><code title={event.hash}>{event.hash.slice(0, 10)}…</code></td></tr>)}</tbody></table></div> : <CmsEmpty title="Belum ada aktivitas yang sesuai." description="Coba filter lain atau lakukan perubahan konten untuk mulai mencatat aktivitas." />}
      <div className="cms-pagination"><span>{filtered.length} dari maksimal 500 peristiwa terbaru</span><div><button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}><DirectionIcon direction="left" /> Sebelumnya</button><span>{pages ? page + 1 : 0} / {pages}</span><button type="button" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Berikutnya <DirectionIcon direction="right" /></button></div></div>
    </section>
  </>;
}
