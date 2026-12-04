import type { Metadata } from "next";
import "./cms.css";
import "./content-models.css";
import "./toast.css";
import "./sidebar.css";

export const metadata: Metadata = { title: { default: "Content Studio", template: "%s · Content Studio" }, robots: { index: false, follow: false } };
export const runtime = "nodejs";
export default function CmsLayout({ children }: { children: React.ReactNode }) { return <div className="cms-app">{children}</div>; }
