import { redirect } from "next/navigation";
import { currentUser } from "@/lib/cms/auth";
import { listDocuments } from "@/lib/cms/store";
import { CmsShell } from "../components/shell";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) redirect("/cms/login");
  return <CmsShell user={user} pending={listDocuments().filter((document) => document.status === "in_review").length}>{children}</CmsShell>;
}
