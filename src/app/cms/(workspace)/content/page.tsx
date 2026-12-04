import { workspaceUser } from "@/lib/cms/workspace";
import { listDocuments } from "@/lib/cms/store";
import { ContentList } from "../../components/content-list";

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await workspaceUser(), params = await searchParams;
  return <ContentList key={params.q || ""} documents={listDocuments()} user={user} query={params.q} />;
}
