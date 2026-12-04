import { notFound } from "next/navigation";
import { workspaceUser } from "@/lib/cms/workspace";
import { getDocument, listRevisions } from "@/lib/cms/store";
import { CmsEditor } from "../../../components/editor";
export default async function EditorPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await workspaceUser(), { id } = await params, document = getDocument(id);
  if (!document) notFound();
  return <CmsEditor key={`${document.id}-${user.id}`} initial={document} initialRevisions={listRevisions(id)} user={user} />;
}
