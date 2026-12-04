import Link from "next/link";
import { workspaceUser } from "@/lib/cms/workspace";
import { listDocuments } from "@/lib/cms/store";
import { bodyPolicy, contentModeDescriptions, contentModeLabels, templateFields } from "@/lib/cms/content-models";
import { CmsPageHeading } from "../../components/ui";

export default async function ContentModelsPage() {
  await workspaceUser();
  const documents = listDocuments();
  return <><CmsPageHeading eyebrow="CONTENT ARCHITECTURE" title="Konten berbeda. Cara edit berbeda." description="Model dipilih aplikasi berdasarkan fungsi halaman. Editor tidak dapat mengubah template, shape, atau model melalui request API." /><div className="cms-model-overview">{Object.entries(contentModeLabels).map(([mode, label]) => <section className="cms-card" key={mode}><strong>{label}</strong><p>{contentModeDescriptions[mode as keyof typeof contentModeDescriptions]}</p><span>{documents.filter((document) => document.model.mode === mode).length} konten</span></section>)}</div><div className="cms-card cms-table-wrap"><table className="cms-table"><thead><tr><th>Halaman</th><th>Model</th><th>Template</th><th>Hak edit isi</th><th>Field presentasi</th></tr></thead><tbody>{documents.map((document) => <tr key={document.id}><td><Link href={`/cms/content/${document.id}`}>{document.title}<small className="cms-model-path">{document.path}</small></Link></td><td>{contentModeLabels[document.model.mode]}</td><td>{document.model.template}</td><td>{bodyPolicy(document.model) === "flexible" ? "Tambah, susun, dan edit blok" : bodyPolicy(document.model) === "text-only" ? "Teks pada slot tetap" : document.model.mode === "collection" ? "Entri data" : "Field template / konfigurasi"}</td><td>{templateFields(document.model.template).length || "—"}</td></tr>)}</tbody></table></div><p className="cms-panel-note">Fase awal: About, profil bank, Open Banking, Hubungan Investor, kampanye, dokumen investor, dan manajemen. Field presentasi untuk halaman lain ditambah bertahap; jangan menganggap semua teks website sudah dikelola CMS. Modul kurs dan kantor belum dimigrasikan ke koleksi data.</p></>;
}
