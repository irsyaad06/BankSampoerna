import type { Metadata } from "next";
import "./globals.css";
import "./campaign.css";
import "./interfaces.css";
import "./search.css";
import "./source.css";
import "./landing.css";
import "./chat-motion.css";
import "./header.css";
import "./exchange.css";
import "./image-loading.css";
import "./category.css";
import "./editorial-pages.css";
import "./corporate-pages.css";
import "./article-blocks.css";

export const metadata: Metadata = {
  title: { default: "Bank Sahabat Sampoerna", template: "%s | Bank Sahabat Sampoerna" },
  description: "Produk dan layanan, solusi digital, dan informasi perusahaan Bank Sahabat Sampoerna.",
  robots: { index: false, follow: false },
  icons: { icon: "/smb-icon.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="id" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
