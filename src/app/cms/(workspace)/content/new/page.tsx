import { workspaceUser } from "@/lib/cms/workspace";
import { canEdit } from "@/lib/cms/types";
import { CmsEditor } from "../../../components/editor";
import { CmsEmpty } from "../../../components/ui";
export default async function NewContentPage() {
  const user = await workspaceUser();
  if (!canEdit(user.role)) return <CmsEmpty title="Akses editor diperlukan." description="Peran Anda dapat meninjau atau menerbitkan konten. Pembuatan draft dilakukan oleh Editor atau Administrator." />;
  return <CmsEditor initial={null} initialRevisions={[]} user={user} />;
}
