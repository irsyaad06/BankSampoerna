import { workspaceUser } from "@/lib/cms/workspace";
import { listDocuments } from "@/lib/cms/store";
import { ContentList } from "../../components/content-list";
export default async function CampaignPage() { return <ContentList documents={listDocuments()} user={await workspaceUser()} mode="campaign" />; }
