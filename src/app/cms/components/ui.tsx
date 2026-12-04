import Link from "next/link";
import { kindLabels, statusLabels, type CmsKind, type CmsStatus } from "@/lib/cms/types";
import { CmsIcon } from "./icons";

export function StatusBadge({ status }: { status: CmsStatus }) { return <span className={`cms-status status-${status}`}><i />{statusLabels[status]}</span>; }
export function KindBadge({ kind }: { kind: CmsKind }) { return <span className={`cms-kind kind-${kind}`}>{kindLabels[kind]}</span>; }
export function CmsPageHeading({ eyebrow, title, description, create = false }: { eyebrow: string; title: string; description: string; create?: boolean }) {
  return <div className="cms-page-heading"><div><p className="cms-eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>{create && <Link className="cms-button cms-primary" href="/cms/content/new"><CmsIcon name="plus" size={17} />Konten baru</Link>}</div>;
}
export function CmsEmpty({ title, description }: { title: string; description: string }) { return <div className="cms-empty"><span><CmsIcon name="review" size={28} /></span><h3>{title}</h3><p>{description}</p></div>; }
export function cmsDate(value: string, time = false) { return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: time ? undefined : "numeric", hour: time ? "2-digit" : undefined, minute: time ? "2-digit" : undefined, timeZone: "Asia/Jakarta" }).format(new Date(value)); }
export const actionLabels: Record<string, string> = { create: "Membuat draft", save: "Menyimpan revisi", submit: "Mengajukan review", approve: "Menyetujui konten", request_changes: "Meminta perbaikan", publish: "Menerbitkan konten", unpublish: "Menarik publikasi", archive: "Mengarsipkan", restore: "Mengembalikan draft", login: "Masuk workspace", logout: "Keluar workspace", add_media: "Menambahkan media", export_audit: "Mengekspor audit", import: "Mengimpor sumber" };
