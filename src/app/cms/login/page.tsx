import { redirect } from "next/navigation";
import { currentUser } from "@/lib/cms/auth";
import { cmsConfigured, demoAccounts, demoMode, DEMO_PASSWORD } from "@/lib/cms/store";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  if (await currentUser()) redirect("/cms");
  return <LoginForm demo={demoMode} configured={cmsConfigured} accounts={demoAccounts} demoPassword={demoMode ? DEMO_PASSWORD : undefined} />;
}
