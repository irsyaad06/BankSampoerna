import type { ReactNode } from "react";
import { BankFooter, BankHeader } from "../bank-chrome";
import { SahabatChat } from "../sahabat-chat";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <><BankHeader />{children}<BankFooter /><SahabatChat /></>;
}
