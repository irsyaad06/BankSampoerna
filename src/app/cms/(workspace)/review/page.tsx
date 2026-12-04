import { workspaceUser } from "@/lib/cms/workspace";
import { listDocuments } from "@/lib/cms/store";
import { ContentList } from "../../components/content-list";
export default async function ReviewPage() { return <ContentList documents={listDocuments()} user={await workspaceUser()} mode="review" />; }
