import { redirect } from "next/navigation";
import { currentUser } from "./auth";
export async function workspaceUser() {
  const user = await currentUser();
  if (!user) redirect("/cms/login");
  return user;
}
