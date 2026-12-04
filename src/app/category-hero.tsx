import Image from "./skeleton-image";
import { DirectionIcon } from "./direction-icon";

const themes: Record<string, { image: string; eyebrow: string; note: string }> = {
  "/product": { image: "/campaign-business.jpg", eyebrow: "SOLUSI UNTUK SETIAP AMBISI", note: "Tumbuh bersama, selangkah lebih jauh." },
  "/sampoerna-digital": { image: "/campaign-digital-workspace.jpg", eyebrow: "TERHUBUNG DENGAN LEBIH BANYAK PELUANG", note: "Lebih terhubung. Lebih banyak kemungkinan." },
  "/about": { image: "/smb-hero.webp", eyebrow: "KENALI SAHABATMU LEBIH DEKAT", note: "Bukan sekadar bank. Sahabat bertumbuh." },
};

export function CategoryHero({ path, title, description }: { path: string; title: string; description?: string[] }) {
  const theme = themes[path];
  return <header className="bank-detail-hero category-hero" data-theme={path.slice(1)}>
    <Image src={theme.image} alt="" fill preload sizes="(max-width: 760px) 100vw, 1380px" className="category-hero-photo" />
    <div className="category-hero-shade" />
    <div className="category-hero-copy">
      <span className="category-eyebrow"><span />{theme.eyebrow}</span>
      <h1>{title}</h1>
      {description?.map((part) => <p key={part}>{part}</p>)}
      <div className="category-hero-signature"><span aria-hidden="true"><DirectionIcon /></span><span>{theme.note}</span></div>
    </div>
    <span className="category-hero-index" aria-hidden="true">BANK SAHABAT SAMPOERNA / {path === "/product" ? "01" : path === "/sampoerna-digital" ? "02" : "03"}</span>
  </header>;
}
