import { currentUser, login, logout } from "@/lib/cms/auth";
import { checkOrigin, cmsError, cmsResponse, readBody } from "@/lib/cms/http";

export const runtime = "nodejs";
export async function GET() { return cmsResponse({ user: await currentUser() }); }
export async function POST(request: Request) {
  try { checkOrigin(request); const body = await readBody(request); return cmsResponse({ user: await login(body.email, body.password) }); } catch (error) { return cmsError(error); }
}
export async function DELETE(request: Request) {
  try { checkOrigin(request); await logout(); return cmsResponse({ ok: true }); } catch (error) { return cmsError(error); }
}
