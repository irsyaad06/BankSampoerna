import { requireUser } from "@/lib/cms/auth";
import { checkOrigin, cmsError, cmsResponse, readBody } from "@/lib/cms/http";
import { listRevisions, transitionDocument } from "@/lib/cms/store";

export const runtime = "nodejs";
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try { checkOrigin(request); const user = await requireUser(); const { id } = await params; return cmsResponse({ document: transitionDocument(user, id, await readBody(request)), revisions: listRevisions(id) }); } catch (error) { return cmsError(error); }
}
