import { requireUser } from "@/lib/cms/auth";
import { checkOrigin, cmsError, cmsResponse, readBody } from "@/lib/cms/http";
import { addMedia, listMedia } from "@/lib/cms/store";

export const runtime = "nodejs";
export async function GET() { try { await requireUser(); return cmsResponse({ media: listMedia() }); } catch (error) { return cmsError(error); } }
export async function POST(request: Request) {
  try { checkOrigin(request); const user = await requireUser(); const id = addMedia(user, await readBody(request)); return cmsResponse({ id, media: listMedia() }, 201); } catch (error) { return cmsError(error); }
}
