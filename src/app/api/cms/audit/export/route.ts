import { requireUser } from "@/lib/cms/auth";
import { cmsError } from "@/lib/cms/http";
import { appendAudit, listAudit } from "@/lib/cms/store";
import { CmsError } from "@/lib/cms/types";

export const runtime = "nodejs";
export async function GET() {
  try {
    const user = await requireUser();
    if (user.role !== "admin") throw new CmsError("Ekspor audit hanya untuk administrator.", 403);
    const rows = listAudit(5000);
    const cell = (value: string | number) => `"${String(value).replace(/^[=+@-]/, (first) => "'" + first).replace(/"/g, '""')}"`;
    const csv = [["Waktu UTC", "Aktor", "Peran", "Aksi", "Judul", "Catatan", "Hash"], ...rows.map((row) => [row.createdAt, row.actorName, row.actorRole, row.action, row.title, row.note, row.hash])].map((row) => row.map(cell).join(",")).join("\r\n");
    appendAudit(user, "export_audit", null, "Ekspor audit", `${rows.length} peristiwa diekspor`);
    return new Response("\uFEFF" + csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="sampoerna-audit-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" } });
  } catch (error) { return cmsError(error); }
}
