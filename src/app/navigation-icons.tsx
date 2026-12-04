import type { ReactNode } from "react";

export type NavigationIconName = "savings" | "financing" | "program" | "api" | "qris" | "transfer" | "profile" | "news" | "investor";

export function NavigationIcon({ name }: { name: NavigationIconName }) {
  const paths: Record<NavigationIconName, ReactNode> = {
    savings: <><path d="M3 8V5a2 2 0 0 1 2-2h12v3" /><rect x="3" y="6" width="18" height="14" rx="3" /><path d="M21 11h-6v5h6m-4-2.5h.01" /></>,
    financing: <><rect x="3" y="7" width="18" height="14" rx="3" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12a22 22 0 0 0 18 0m-9 0v3" /></>,
    program: <><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M5 12v9h14v-9M12 8v13" /><path d="M12 8H8a3 3 0 1 1 3-3zm0 0h4a3 3 0 1 0-3-3z" /></>,
    api: <><path d="m7 7-5 5 5 5m10-10 5 5-5 5m-3-13-4 16" /></>,
    qris: <><rect x="3" y="3" width="6" height="6" rx="1" /><rect x="15" y="3" width="6" height="6" rx="1" /><rect x="3" y="15" width="6" height="6" rx="1" /><path d="M15 15h3v3h3m-6 0v3h3m3-6v-3M12 3v3m0 6v3M3 12h3" /></>,
    transfer: <><rect x="3" y="3" width="18" height="6" rx="2" /><path d="M6 6h.01M9 6h.01M4 14h13m-3-3 3 3-3 3m6 3H7m3-3-3 3 3 3" /></>,
    profile: <><path d="m3 8 9-5 9 5M3 9h18M5 10v8m5-8v8m4-8v8m5-8v8M3 21h18M3 18h18" /></>,
    news: <><path d="M4 3h13v16a2 2 0 0 0 4 0V8h-4M4 3v16a2 2 0 0 0 2 2h13" /><rect x="7" y="7" width="7" height="4" rx=".5" /><path d="M7 14h7m-7 3h5" /></>,
    investor: <><path d="M4 3v17h17M8 16v-4m5 4V9m5 7v-5M7 8l5-4 4 2 5-4" /></>,
  };
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
