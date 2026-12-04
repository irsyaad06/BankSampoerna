import { CmsError } from "./types";

export function checkOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const expected = process.env.CMS_ORIGIN || new URL(request.url).origin;
  if (!origin || origin !== expected || request.headers.get("sec-fetch-site") === "cross-site") throw new CmsError("Permintaan lintas situs tidak diizinkan.", 403);
}
export async function readBody(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) throw new CmsError("Gunakan format JSON.", 415);
  if (Number(request.headers.get("content-length")) > 600000) throw new CmsError("Data terlalu besar.", 413);
  const text = await request.text();
  if (Buffer.byteLength(text) > 600000) throw new CmsError("Data terlalu besar.", 413);
  try {
    const body: unknown = JSON.parse(text);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
    return body as Record<string, unknown>;
  } catch { throw new CmsError("Format data tidak valid."); }
}
export function cmsResponse(value: unknown, status = 200) {
  return Response.json(value, { status, headers: { "Cache-Control": "no-store" } });
}
export function cmsError(error: unknown) {
  if (error instanceof CmsError) return cmsResponse({ error: error.message }, error.status);
  console.error("[cms]", error);
  return cmsResponse({ error: "Terjadi kesalahan pada penyimpanan. Coba lagi atau hubungi administrator." }, 500);
}
