import { requireUser } from "@/lib/cms/auth";
import { checkOrigin, cmsError, cmsResponse, readBody } from "@/lib/cms/http";
import { getDocument, listRevisions, saveDocument } from "@/lib/cms/store";
import { CmsError } from "@/lib/cms/types";

type Context = { params: Promise<{ id: string }> };
export const runtime = "nodejs";
export async function GET(_request: Request, { params }: Context) {
  try { await requireUser(); const { id } = await params; const document = getDocument(id); if (!document) throw new CmsError("Konten tidak ditemukan.", 404); return cmsResponse({ document, revisions: listRevisions(id) }); } catch (error) { return cmsError(error); }
}
export async function PATCH(request: Request, { params }: Context) {
  try { checkOrigin(request); const user = await requireUser(); const { id } = await params; return cmsResponse({ document: saveDocument(user, id, await readBody(request)), revisions: listRevisions(id) }); } catch (error) { return cmsError(error); }
}
