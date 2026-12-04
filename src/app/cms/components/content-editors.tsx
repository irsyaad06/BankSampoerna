"use client";

import { useState } from "react";
import { CustomSelect } from "@/app/custom-select";
import { DirectionIcon } from "@/app/direction-icon";
import { templateFields } from "@/lib/cms/content-models";
import type { CmsEntry, ContentBlock, ContentModel } from "@/lib/cms/types";
import { CmsIcon } from "./icons";
import type { HeroCampaign } from "@/lib/cms/types";

export function CampaignFieldsEditor({ campaign, onChange, disabled }: { campaign: HeroCampaign & { position: number }; onChange: (value: HeroCampaign & { position: number }) => void; disabled: boolean }) {
  const stringFields: { key: "label" | "tag" | "cta" | "href" | "caption" | "captionBold"; label: string; max: number }[] = [
    { key: "label", label: "Label di atas headline", max: 70 }, { key: "tag", label: "Tag kampanye", max: 40 },
    { key: "cta", label: "Teks tombol utama", max: 32 }, { key: "href", label: "Tujuan tombol", max: 300 },
    { key: "caption", label: "Caption foto", max: 70 }, { key: "captionBold", label: "Caption utama", max: 70 },
  ];
  return <section className="cms-campaign-fields"><h3><CmsIcon name="lock" size={18} />Hero kampanye · template terkunci</h3>{campaign.title.map((line, index) => <label key={index}>Headline baris {index + 1}<input value={line} maxLength={24} disabled={disabled} onChange={(event) => onChange({ ...campaign, title: campaign.title.map((value, i) => i === index ? event.target.value : value) })} /></label>)}{stringFields.map((field) => <label key={field.key}>{field.label}<input value={campaign[field.key]} maxLength={field.max} disabled={disabled} onChange={(event) => onChange({ ...campaign, [field.key]: event.target.value })} /></label>)}<label>Posisi dalam carousel<input type="number" min={0} max={20} value={campaign.position} disabled={disabled} onChange={(event) => onChange({ ...campaign, position: Number(event.target.value) })} /><small>Posisi lebih kecil muncul lebih awal. Struktur hero tetap dikendalikan aplikasi.</small></label></section>;
}

type BlockType = ContentBlock["type"];
const blockLabels: Record<BlockType, string> = { paragraph: "Paragraf", heading: "Judul bagian", quote: "Kutipan", image: "Gambar", list: "Daftar", table: "Tabel" };
const initialBlock = (type: BlockType): ContentBlock => {
  if (type === "image") return { type, src: "", alt: "", caption: "" };
  if (type === "quote") return { type, text: "", attribution: "" };
  if (type === "list") return { type, ordered: false, items: [""] };
  if (type === "table") return { type, rows: [[{ text: "", header: true, colSpan: 1, rowSpan: 1 }], [{ text: "", header: false, colSpan: 1, rowSpan: 1 }]] };
  return { type, text: "" };
};

export function BlocksEditor({ blocks, onChange, disabled, locked = false }: { blocks: ContentBlock[]; onChange: (blocks: ContentBlock[]) => void; disabled: boolean; locked?: boolean }) {
  const [type, setType] = useState<BlockType>("paragraph");
  function update(index: number, block: ContentBlock) { onChange(blocks.map((value, i) => i === index ? block : value)); }
  function move(index: number, delta: number) { const next = [...blocks]; [next[index], next[index + delta]] = [next[index + delta], next[index]]; onChange(next); }
  return <div className="cms-blocks-editor">
    <div className="cms-model-help"><CmsIcon name={locked ? "lock" : "file"} /><p>{locked ? "Jumlah, jenis, urutan, dan bentuk blok tetap. Anda hanya mengubah teks atau nilai pada slot yang disediakan." : "Susun isi artikel dengan blok. Tidak ada HTML bebas; gaya visual mengikuti desain website."}</p></div>
    {blocks.map((block, index) => <section className="cms-edit-block" key={index}>
      <header><strong>{String(index + 1).padStart(2, "0")} / {blockLabels[block.type]}</strong>{!locked && <div><button type="button" aria-label={`Naikkan blok ${index + 1}`} disabled={disabled || index === 0} onClick={() => move(index, -1)}><DirectionIcon direction="up" /></button><button type="button" aria-label={`Turunkan blok ${index + 1}`} disabled={disabled || index === blocks.length - 1} onClick={() => move(index, 1)}><DirectionIcon direction="down" /></button><button type="button" aria-label={`Hapus blok ${index + 1}`} disabled={disabled} onClick={() => onChange(blocks.filter((_, i) => i !== index))}><CmsIcon name="close" size={15} /></button></div>}</header>
      <fieldset disabled={disabled}>
        {(block.type === "paragraph" || block.type === "heading" || block.type === "quote") && <label>{blockLabels[block.type]}<textarea rows={block.type === "heading" ? 2 : 4} value={block.text} onChange={(event) => update(index, { ...block, text: event.target.value })} /></label>}
        {block.type === "quote" && <label>Atribusi<input value={block.attribution} onChange={(event) => update(index, { ...block, attribution: event.target.value })} /></label>}
        {block.type === "image" && <><label>URL gambar<input value={block.src} onChange={(event) => update(index, { ...block, src: event.target.value })} placeholder="/gambar.jpg atau URL aset yang diizinkan" /></label><label>Deskripsi alternatif<input value={block.alt} onChange={(event) => update(index, { ...block, alt: event.target.value })} /></label><label>Caption<input value={block.caption} onChange={(event) => update(index, { ...block, caption: event.target.value })} /></label></>}
        {block.type === "list" && <><label>Isi daftar · satu item per baris<textarea rows={Math.min(10, Math.max(3, block.items.length))} value={block.items.join("\n")} onChange={(event) => update(index, { ...block, items: event.target.value.split("\n") })} /><small>{locked ? "Jumlah item tidak boleh berubah." : "Gunakan baris baru untuk menambah item."}</small></label>{!locked && <label><input type="checkbox" checked={block.ordered} onChange={(event) => update(index, { ...block, ordered: event.target.checked })} /> Daftar bernomor</label>}</>}
        {block.type === "table" && <div className="cms-edit-table">{block.rows.map((row, r) => <div key={r}>{row.map((cell, c) => <label key={c}>Baris {r + 1} · sel {c + 1}<textarea rows={2} value={cell.text} onChange={(event) => update(index, { ...block, rows: block.rows.map((row, ri) => ri === r ? row.map((value, ci) => ci === c ? { ...value, text: event.target.value } : value) : row) })} /></label>)}</div>)}{!locked && <div className="cms-table-actions"><button type="button" className="cms-button cms-secondary" disabled={block.rows.length >= 500 || block.rows.some((row) => row.some((cell) => cell.colSpan > 1 || cell.rowSpan > 1))} onClick={() => update(index, { ...block, rows: [...block.rows, (block.rows[0] || [{ text: "", header: false, colSpan: 1, rowSpan: 1 }]).map(() => ({ text: "", header: false, colSpan: 1, rowSpan: 1 }))] })}>Tambah baris</button><button type="button" className="cms-button cms-secondary" disabled={block.rows.some((row) => row.length >= 30 || row.some((cell) => cell.colSpan > 1 || cell.rowSpan > 1))} onClick={() => update(index, { ...block, rows: block.rows.map((row, ri) => [...row, { text: "", header: ri === 0, colSpan: 1, rowSpan: 1 }]) })}>Tambah kolom</button></div>}</div>}
      </fieldset>
    </section>)}
    {!locked && <div className="cms-add-block"><CustomSelect label="Jenis blok baru" value={type} onChange={(value) => setType(value as BlockType)} options={Object.entries(blockLabels).map(([value, label]) => ({ value, label }))} /><button className="cms-button cms-secondary" type="button" disabled={disabled || blocks.length >= 500} onClick={() => onChange([...blocks, initialBlock(type)])}><CmsIcon name="plus" size={16} />Tambah blok</button></div>}
  </div>;
}

export function TemplateFieldsEditor({ model, blocks, values, onChange, disabled }: { model: ContentModel; blocks: ContentBlock[]; values: Record<string, string>; onChange: (values: Record<string, string>) => void; disabled: boolean }) {
  const fields = templateFields(model.template, blocks);
  return <div className="cms-template-fields">{[...new Set(fields.map((field) => field.section))].map((section) => <details open key={section}><summary><CmsIcon name="lock" size={16} />{section}<span>STRUKTUR TERKUNCI</span></summary><div>{fields.filter((field) => field.section === section).map((field) => <label key={field.key}>{field.label}{field.required ? " *" : ""}{field.max > 160 ? <textarea rows={3} value={values[field.key] ?? field.default} maxLength={field.max} disabled={disabled} onChange={(event) => onChange({ ...values, [field.key]: event.target.value })} /> : <input value={values[field.key] ?? field.default} maxLength={field.max} disabled={disabled} onChange={(event) => onChange({ ...values, [field.key]: event.target.value })} />}<small>{(values[field.key] ?? field.default).length}/{field.max} karakter</small></label>)}</div></details>)}</div>;
}

export function CollectionEditor({ entries, onChange, disabled, template }: { entries: CmsEntry[]; onChange: (entries: CmsEntry[]) => void; disabled: boolean; template: string }) {
  const [query, setQuery] = useState(""), [page, setPage] = useState(0);
  const filtered = entries.map((entry, index) => ({ entry, index })).filter(({ entry }) => `${entry.title} ${entry.date} ${entry.description}`.toLowerCase().includes(query.toLowerCase().trim()));
  const pages = Math.ceil(filtered.length / 6);
  function update(index: number, key: keyof CmsEntry, value: string) { onChange(entries.map((entry, i) => i === index ? { ...entry, [key]: value } : entry)); }
  return <div className="cms-collection-editor"><div className="cms-collection-toolbar"><label>Cari entri<input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }} placeholder="Nama atau periode…" /></label><button className="cms-button cms-secondary" type="button" disabled={disabled} onClick={() => { onChange([{ id: crypto.randomUUID(), title: "", url: "", date: "", description: "", image: "", imageAlt: "" }, ...entries]); setQuery(""); setPage(0); }}><CmsIcon name="plus" size={16} />Tambah entri</button></div><p className="cms-panel-note" role="status">{filtered.length} dari {entries.length} entri. Perubahan baru tersimpan setelah menyimpan draft.</p>
    {filtered.slice(page * 6, (page + 1) * 6).map(({ entry, index }) => <details className="cms-collection-entry" key={entry.id}>
      <summary>{entry.title || "Entri baru"}<span>{template === "documents" ? entry.date || "Dokumen" : entry.group || "Profil"}</span></summary>
      <fieldset disabled={disabled}>
        <label>{template === "documents" ? "Nama dokumen" : "Nama lengkap"}<input value={entry.title} maxLength={500} onChange={(event) => update(index, "title", event.target.value)} /></label>
        {template === "documents" ? <><label>URL PDF HTTPS<input value={entry.url} onChange={(event) => update(index, "url", event.target.value)} /></label><label>Tanggal atau periode<input value={entry.date} placeholder="Contoh: Juni 2026" onChange={(event) => update(index, "date", event.target.value)} /></label></> : <>
          <label>Kelompok<input value={entry.group || ""} placeholder="Contoh: Dewan Komisaris" maxLength={100} onChange={(event) => update(index, "group", event.target.value)} /></label>
          <label>Jabatan / keterangan<textarea rows={3} value={entry.description} onChange={(event) => update(index, "description", event.target.value)} /></label>
          <label>URL foto<input value={entry.image} onChange={(event) => update(index, "image", event.target.value)} /></label>
          <label>Deskripsi foto<input value={entry.imageAlt} onChange={(event) => update(index, "imageAlt", event.target.value)} /></label>
        </>}
        <button className="cms-text-button cms-danger" type="button" onClick={() => { onChange(entries.filter((_, i) => i !== index)); setPage(0); }}>Hapus dari draft</button>
      </fieldset>
    </details>)}
    {pages > 1 && <div className="cms-pagination"><button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}><DirectionIcon direction="left" />Sebelumnya</button><span>{page + 1} / {pages}</span><button type="button" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Berikutnya<DirectionIcon direction="right" /></button></div>}
  </div>;
}
