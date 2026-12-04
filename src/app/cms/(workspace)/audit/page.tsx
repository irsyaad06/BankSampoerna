import { workspaceUser } from "@/lib/cms/workspace";
import { checkAuditIntegrity, listAudit } from "@/lib/cms/store";
import { AuditList } from "../../components/audit-list";
export default async function AuditPage() { return <AuditList events={listAudit()} integrity={checkAuditIntegrity()} user={await workspaceUser()} />; }
