import type { CmsKind, CmsPayload, ContentBlock, ContentMode, ContentModel } from "./types";

export type TemplateField = { key: string; label: string; section: string; default: string; max: number; required: boolean };
export const contentModeLabels: Record<ContentMode, string> = { article: "Artikel fleksibel", template: "Template terkunci", collection: "Data terstruktur" };
export const contentModeDescriptions: Record<ContentMode, string> = {
  article: "Susun blok artikel. Header, footer, warna, dan komponen website tetap dikendalikan aplikasi.",
  template: "Ubah konten pada field yang disediakan. Shape, urutan section, dan struktur layout dikunci.",
  collection: "Kelola entri data. Tampilan daftar, pencarian, dan pagination dibentuk oleh aplikasi.",
};
const fixedTemplates: Record<string, string> = {
  "/about": "about", "/article/bank-sahabat-sampoerna": "bank-profile",
  "/article/open-banking": "open-banking", "/hubungan-investor": "investor",
  "/product": "product-catalog", "/sampoerna-digital": "digital-catalog",
  "/privacy-policy": "legal-document", "/term-and-condition": "legal-document",
  "/office": "office-directory", "/contact": "contact", "/": "home",
};
const documentPaths = new Set([
  "/hubungan-investor/laporan-tahunan-dan-berkelanjutan", "/hubungan-investor/laporan-keuangan-diaudit",
  "/hubungan-investor/laporan-keuangan-entitas-induk", "/hubungan-investor/fakta-material",
  "/laporan-publikasi/bulanan", "/laporan-publikasi/kuartalan",
  "/laporan-publikasi/eksposur-risiko-dan-modal", "/laporan-publikasi/rasio-likuiditas",
  "/laporan-tata-kelola-perusahaan",
]);

/** The server chooses the model. A client cannot turn a locked page into an article. */
export function contentModelFor(path: string, kind: CmsKind): ContentModel {
  const model = (mode: ContentMode, template: string): ContentModel => ({ mode, template, version: 1 });
  if (fixedTemplates[path]) return model("template", fixedTemplates[path]);
  if (documentPaths.has(path)) return model("collection", "documents");
  if (path === "/about/management") return model("collection", "people");
  if (kind === "campaign") return model("template", "campaign");
  if (kind === "news" || /^\/(news\/detail|kepedulian-sosial|siaran-pers)\//.test(path)) return model("article", "article");
  if (kind === "product") return model("template", "product-detail");
  return model("template", "information-page");
}

const field = (key: string, label: string, section: string, value: string, max = 160, required = true): TemplateField => ({ key, label, section, default: value, max, required });
const hero = (eyebrow: string, line1: string, line2: string, description: string) => [
  field("hero.eyebrow", "Label hero", "Hero", eyebrow, 90),
  field("hero.line1", "Headline baris pertama", "Hero", line1, 70),
  field("hero.line2", "Headline baris kedua", "Hero", line2, 70),
  field("hero.description", "Pengantar", "Hero", description, 700),
];

export function templateFields(template: string, blocks: ContentBlock[] = []): TemplateField[] {
  if (template === "about") return [
    ...hero("TENTANG BANK SAHABAT SAMPOERNA", "Bertumbuh bersama.", "Berarti bagi sesama.", "Kenali perjalanan, orang-orang, dan komitmen di balik Bank Sahabat Sampoerna. Berawal dari kepercayaan, melangkah untuk membuka lebih banyak kesempatan."),
    field("hero.cta", "Teks tombol", "Hero", "Kenali lebih dekat", 40),
    field("hero.image", "URL foto hero", "Hero", "/campaign-business.jpg", 2000),
    field("hero.imageAlt", "Deskripsi foto hero", "Hero", "Ilustrasi interaksi pelaku usaha dan pelanggan", 300),
    field("profile.line1", "Judul baris pertama", "Profil & filosofi", "Kepercayaan yang"),
    field("profile.line2", "Judul baris kedua", "Profil & filosofi", "menghubungkan kita."),
    field("profile.description", "Penjelasan filosofi", "Profil & filosofi", "Simbol tiga tangan pada identitas Bank Sampoerna merepresentasikan sinergi yang harmonis antara bank, nasabah yang mempercayakan dananya, dan nasabah yang menerima penyaluran kredit.", 1000),
    field("history.line1", "Judul baris pertama", "Perjalanan", "Setiap langkah"),
    field("history.line2", "Judul baris kedua", "Perjalanan", "membawa arti."),
    field("directory.line1", "Judul baris pertama", "Navigasi perusahaan", "Di balik setiap layanan,"),
    field("directory.line2", "Judul baris kedua", "Navigasi perusahaan", "ada komitmen bersama."),
  ];
  if (template === "bank-profile") return [
    ...hero("PROFIL PERUSAHAAN", "Kepercayaan yang", "menggerakkan peluang.", "Kenali identitas dan perjalanan Bank Sahabat Sampoerna, dari awal pendirian hingga perubahan nama yang menjadi bagian dari sejarah perusahaan."),
    field("hero.cta", "Teks tombol", "Hero", "Baca perjalanan kami", 40),
  ];
  if (template === "investor") return [
    ...hero("HUBUNGAN INVESTOR", "Informasi terbuka.", "Keputusan terarah.", "Akses laporan keuangan, publikasi, dan keterbukaan informasi Bank Sahabat Sampoerna. Temukan dokumen yang Anda perlukan dalam satu ruang."),
    field("hero.cta", "Teks tombol", "Hero", "Telusuri arsip laporan", 40),
    field("archive.line1", "Judul baris pertama", "Arsip laporan", "Arsip yang tertata."),
    field("archive.line2", "Judul baris kedua", "Arsip laporan", "Lebih mudah ditemukan."),
  ];
  if (template === "open-banking") {
    const after = (label: string) => {
      const i = blocks.findIndex((block) => "text" in block && block.text.trim() === label);
      const next = i >= 0 ? blocks[i + 1] : undefined;
      return next?.type === "paragraph" ? next.text : "";
    };
    const titles = ["Pembukaan Rekening Tabungan BSS", "Penautan Rekening", "Virtual Account", "Transfer Dana", "Pembayaran QRIS", "Informasi Saldo dan Mutasi Rekening"];
    const benefits = ["Pembukaan Rekening Secara Online", "Fleksibel", "Aman dan Handal", "Dukungan Integrasi"];
    return [
      ...hero("SAMPOERNA DIGITAL / OPEN BANKING", "Lebih terhubung.", "Lebih banyak peluang.", "Integrasikan layanan perbankan di aplikasi Anda. Beri kemudahan bagi pelanggan untuk bertransaksi dan mengelola keuangan, dalam pengalaman yang Anda bangun."),
      field("hero.cta", "Teks tombol", "Hero", "Jajaki kemitraan", 40),
      ...titles.flatMap((title, index) => [
        field(`services.${index}.title`, `Kapabilitas ${index + 1}: judul`, "Kapabilitas API", title, 100),
        field(`services.${index}.description`, `Kapabilitas ${index + 1}: penjelasan`, "Kapabilitas API", after(title), 1000),
      ]),
      ...benefits.flatMap((title, index) => [
        field(`benefits.${index}.title`, `Keuntungan ${index + 1}: judul`, "Keuntungan", title, 100),
        field(`benefits.${index}.description`, `Keuntungan ${index + 1}: penjelasan`, "Keuntungan", after(title), 1000),
      ]),
    ];
  }
  return [];
}

export function bodyPolicy(model: ContentModel) {
  if (model.mode === "article") return "flexible";
  if (model.mode === "collection" || ["about", "investor", "open-banking", "campaign", "home", "product-catalog", "digital-catalog", "contact", "office-directory"].includes(model.template)) return "locked";
  return "text-only";
}

export function withContentModel(path: string, kind: CmsKind, payload: CmsPayload): CmsPayload {
  const model = contentModelFor(path, kind);
  const defaults = Object.fromEntries(templateFields(model.template, payload.blocks).map((field) => [field.key, field.default]));
  return { ...payload, model, presentation: { ...defaults, ...payload.presentation } };
}

export function templateText(source: { presentation?: Record<string, string> }, key: string, fallback: string) {
  return source.presentation?.[key] ?? fallback;
}
