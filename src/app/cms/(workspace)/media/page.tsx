import { workspaceUser } from "@/lib/cms/workspace";
import { listMedia } from "@/lib/cms/store";
import { MediaLibrary } from "../../components/media-library";
export default async function MediaPage() { const user = await workspaceUser(); return <MediaLibrary initial={listMedia()} user={user} />; }
