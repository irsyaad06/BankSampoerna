import type { ReactNode } from "react";

type IconName = "shield" | "wallet" | "building" | "digital" | "phone" | "exchange" | "mail" | "globe" | "pin";

export function LandingIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    shield: <><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z" /><path d="m8 12 3 3 5-6" /></>,
    wallet: <><rect x="3" y="6" width="18" height="14" rx="3" /><path d="M3 8V5a2 2 0 0 1 2-2h12v3m4 5h-6v5h6" /><path d="M17 13.5h.01" /></>,
    building: <><path d="m3 8 9-5 9 5M3 9h18M5 10v8m5-8v8m4-8v8m5-8v8M3 21h18M3 18h18" /></>,
    digital: <><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M10 5h4m-3 14h2M9 10h6m-6 4h4" /></>,
    phone: <path d="M21 16v3a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2h3l2 5-3 2a13 13 0 0 0 7 7l2-3z" />,
    exchange: <><path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m3 7 9 6 9-6" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></>,
    pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>,
  };
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
