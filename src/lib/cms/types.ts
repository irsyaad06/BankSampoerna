export type CmsRole = "editor" | "reviewer" | "publisher" | "admin";
export type CmsKind = "page" | "product" | "news" | "campaign";
export type CmsStatus = "draft" | "in_review" | "approved" | "published" | "archived";
export type CmsUser = { id: string; name: string; email: string; role: CmsRole };
export type ContentBlock = { type: "heading" | "paragraph"; text: string } | { type: "quote"; text: string; attribution: string } | { type: "image"; src: string; alt: string; caption: string } | { type: "list"; ordered: boolean; items: string[] } | { type: "table"; rows: { text: string; header: boolean; colSpan: number; rowSpan: number }[][] };
export type ContentMode = "article" | "template" | "collection";
export type ContentModel = { mode: ContentMode; template: string; version: 1 };
export type CmsEntry = { id: string; title: string; url: string; date: string; description: string; image: string; imageAlt: string; group?: string };
export type HeroCampaign = { label: string; title: string[]; description: string; cta: string; href: string; tag: string; caption: string; captionBold: string; image: string; alt: string };
export type CmsPayload = {
  title: string;
  summary: string;
  blocks: ContentBlock[];
  image: string;
  imageAlt: string;
  seoDescription: string;
  sourceUrl: string;
  displayDate: string;
  campaign?: HeroCampaign & { position: number };
  model?: ContentModel;
  presentation?: Record<string, string>;
  entries?: CmsEntry[];
};
export type CmsDocument = {
  id: string; path: string; kind: CmsKind; status: CmsStatus; version: number;
  payload: CmsPayload; editorId: string; editorName: string; approvedBy: string | null;
  publishedVersion: number | null; createdAt: string; updatedAt: string; publishedAt: string | null;
};
export type CmsSummary = Omit<CmsDocument, "payload"> & { title: string; summary: string; image: string; model: ContentModel };
export type CmsAudit = { id: number; actorId: string; actorName: string; actorRole: string; action: string; documentId: string | null; title: string; note: string; createdAt: string; hash: string };
export type CmsRevision = { id: number; version: number; status: CmsStatus; actorName: string; note: string; createdAt: string; payload: CmsPayload };
export type CmsMedia = { id: string; url: string; alt: string; credit: string; createdAt: string; createdBy: string; source: "source" | "editor" };
export const roleLabels: Record<CmsRole, string> = { editor: "Editor", reviewer: "Reviewer", publisher: "Publisher", admin: "Administrator" };
export const kindLabels: Record<CmsKind, string> = { page: "Halaman", product: "Produk", news: "Berita", campaign: "Kampanye" };
export const statusLabels: Record<CmsStatus, string> = { draft: "Draft", in_review: "Menunggu review", approved: "Disetujui", published: "Terbit", archived: "Diarsipkan" };
export const canEdit = (role: CmsRole) => role === "editor" || role === "admin";
export const canReview = (role: CmsRole) => role === "reviewer" || role === "admin";
export const canPublish = (role: CmsRole) => role === "publisher" || role === "admin";
export class CmsError extends Error {
  constructor(message: string, public status = 400) { super(message); this.name = "CmsError"; }
}
