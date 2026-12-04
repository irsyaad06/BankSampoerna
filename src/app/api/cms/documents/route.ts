import { requireUser } from "@/lib/cms/auth";
import { checkOrigin, cmsError, cmsResponse, readBody } from "@/lib/cms/http";
import { createDocument, listDocuments } from "@/lib/cms/store";

export const runtime = "nodejs";
export async function GET() {
  try { await requireUser(); return cmsResponse({ documents: listDocuments() }); } catch (error) { return cmsError(error); }
}
export async function POST(request: Request) {
  try { checkOrigin(request); const user = await requireUser(); return cmsResponse({ document: createDocument(user, await readBody(request)) }, 201); } catch (error) { return cmsError(error); }
}
