"use client";

import Image from "../../skeleton-image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { roleLabels, type CmsUser } from "@/lib/cms/types";
import { CmsIcon, type CmsIconName } from "./icons";
import { cmsRequest } from "./request";
import { useSidebarPreference } from "./sidebar-preference";

const navigation: { label: string; href: string; icon: CmsIconName; section?: string }[] = [
  { label: "Ringkasan", href: "/cms", icon: "grid", section: "WORKSPACE" },
  { label: "Konten website", href: "/cms/content", icon: "file" },
  { label: "Kampanye hero", href: "/cms/campaigns", icon: "campaign" },
  { label: "Pustaka media", href: "/cms/media", icon: "image" },
  { label: "Pusat persetujuan", href: "/cms/review", icon: "review", section: "TATA KELOLA" },
  { label: "Audit trail", href: "/cms/audit", icon: "history" },
  { label: "Pengguna & akses", href: "/cms/access", icon: "users" },
  { label: "Pengaturan", href: "/cms/settings", icon: "settings" },
];
function CmsSidebar({ user, activeHref, pending, onNavigate, collapsed = false }: { user: CmsUser; activeHref: string; pending: number; onNavigate: () => void; collapsed?: boolean }) {
  const tooltipId = useId();
  const [tooltip, setTooltip] = useState<{ label: string; top: number; left: number } | null>(null);
  useEffect(() => {
    if (!collapsed) return;
    const clearTooltip = () => setTooltip(null);
    window.addEventListener("scroll", clearTooltip, true);
    window.addEventListener("resize", clearTooltip);
    return () => {
      window.removeEventListener("scroll", clearTooltip, true);
      window.removeEventListener("resize", clearTooltip);
    };
  }, [collapsed]);
  function showTooltip(target: HTMLAnchorElement, label: string) {
    if (!collapsed) return;
    const rect = target.getBoundingClientRect();
    const sidebar = target.closest(".cms-sidebar")?.getBoundingClientRect();
    setTooltip({ label, top: rect.top + rect.height / 2, left: (sidebar?.right ?? rect.right) + 12 });
  }
  function navigate() { setTooltip(null); onNavigate(); }
  return <>
    <Link href="/cms" className="cms-brand" aria-label="Bank Sahabat Sampoerna · Content Studio" onClick={navigate}>
      <Image src={collapsed ? "/smb-icon.png" : "/logo_bs.png"} alt="Bank Sahabat Sampoerna" width={collapsed ? 40 : 150} height={collapsed ? 40 : 51} />
      {!collapsed && <span>CONTENT STUDIO <i>01</i></span>}
    </Link>
    <nav className="cms-side-nav" aria-label="Navigasi CMS" onKeyDown={(event) => { if (event.key === "Escape") setTooltip(null); }}>
      {navigation.filter((item) => item.href !== "/cms/access" || user.role === "admin").map((item) => {
        const count = item.href === "/cms/review" ? pending : 0;
        const label = `${item.label}${count > 0 ? `, ${count} pengajuan` : ""}`;
        return <div key={item.href} data-section={item.section || undefined}>
          {item.section && !collapsed && <p>{item.section}</p>}
          <Link href={item.href} className={activeHref === item.href ? "is-active" : ""} aria-label={label}
            aria-current={activeHref === item.href ? "page" : undefined}
            aria-describedby={collapsed && tooltip?.label === label ? tooltipId : undefined}
            onClick={navigate} onMouseEnter={(event) => showTooltip(event.currentTarget, label)} onMouseLeave={() => setTooltip(null)}
            onFocus={(event) => showTooltip(event.currentTarget, label)} onBlur={() => setTooltip(null)}>
            <CmsIcon name={item.icon} size={19} />
            {!collapsed && <span>{item.label}</span>}
            {count > 0 && <b aria-hidden="true">{collapsed && count > 99 ? "99+" : count}</b>}
          </Link>
        </div>;
      })}
    </nav>
    <div className="cms-sidebar-bottom">
      {!collapsed && <div className="cms-workspace-card"><span><CmsIcon name="shield" size={17} />Editorial workspace</span><p>Konten terkontrol.<br />Setiap perubahan tercatat.</p><small>INTERNAL · PROTOTIPE LOKAL</small></div>}
      <Link href="/" target="_blank" rel="noopener noreferrer" aria-label="Lihat website publik (tab baru)"
        aria-describedby={collapsed && tooltip?.label === "Lihat website publik" ? tooltipId : undefined}
        onMouseEnter={(event) => showTooltip(event.currentTarget, "Lihat website publik")} onMouseLeave={() => setTooltip(null)}
        onFocus={(event) => showTooltip(event.currentTarget, "Lihat website publik")} onBlur={() => setTooltip(null)}
        onKeyDown={(event) => { if (event.key === "Escape") setTooltip(null); }}>
        <CmsIcon name="external" size={17} />{!collapsed && <span>Lihat website publik</span>}
      </Link>
    </div>
    {collapsed && tooltip && createPortal(<span id={tooltipId} className="cms-sidebar-tooltip" role="tooltip" style={{ top: tooltip.top, left: tooltip.left }}>{tooltip.label}</span>, document.body)}
  </>;
}
export function CmsShell({ user, pending, children }: { user: CmsUser; pending: number; children: ReactNode }) {
  const pathname = usePathname(), router = useRouter(), search = useRef<HTMLInputElement>(null), drawer = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState(""), [loggingOut, setLoggingOut] = useState(false), [error, setError] = useState("");
  const { collapsed, toggle } = useSidebarPreference();
  const active = navigation.find((item) => item.href === pathname || item.href !== "/cms" && pathname.startsWith(item.href)) || navigation[0];
  useEffect(() => {
    function shortcut(event: KeyboardEvent) { if ((event.metaKey || event.ctrlKey) && event.key === "k") { event.preventDefault(); search.current?.focus(); } }
    window.addEventListener("keydown", shortcut); return () => window.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 1050px)");
    const closeMobileDrawer = () => { if (!mobile.matches) drawer.current?.close(); };
    mobile.addEventListener("change", closeMobileDrawer);
    return () => mobile.removeEventListener("change", closeMobileDrawer);
  }, []);
  const initials = user.name.split(" ").slice(0, 2).map((word) => word[0]).join("");
  return <div className="cms-workspace" data-sidebar-collapsed={collapsed || undefined}>
    <a className="cms-skip" href="#cms-main">Lewati ke workspace</a>
    <aside id="cms-desktop-sidebar" className="cms-sidebar" aria-label="Sidebar CMS"><CmsSidebar user={user} activeHref={active.href} pending={pending} onNavigate={() => drawer.current?.close()} collapsed={collapsed} /></aside>
    <dialog ref={drawer} className="cms-mobile-drawer" aria-label="Menu workspace"><button type="button" className="cms-icon-button cms-drawer-close" aria-label="Tutup menu CMS" onClick={() => drawer.current?.close()}><CmsIcon name="close" /></button><CmsSidebar user={user} activeHref={active.href} pending={pending} onNavigate={() => drawer.current?.close()} /></dialog>
    <div className="cms-main-frame"><header className="cms-topbar"><div className="cms-topbar-section"><button type="button" className="cms-icon-button cms-desktop-sidebar-toggle" aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"} aria-expanded={!collapsed} aria-controls="cms-desktop-sidebar" onClick={toggle}><CmsIcon name={collapsed ? "panel-expand" : "panel-collapse"} /></button><button type="button" className="cms-icon-button cms-mobile-toggle" aria-label="Buka menu CMS" onClick={() => drawer.current?.showModal()}><CmsIcon name="menu" /></button><span className="cms-topbar-home">Workspace</span><CmsIcon name="chevron" size={12} /><strong>{active.label}</strong></div><form className="cms-global-search" onSubmit={(event) => { event.preventDefault(); router.push(`/cms/content?q=${encodeURIComponent(query)}`); }}><CmsIcon name="search" size={17} /><input ref={search} aria-label="Pencarian global CMS" placeholder="Cari konten…" value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>⌘ K</kbd></form><div className="cms-topbar-user"><Link className="cms-review-shortcut" href="/cms/review" aria-label={`Pusat persetujuan, ${pending} pengajuan`}><CmsIcon name="review" size={20} />{pending > 0 && <i />}</Link><span className="cms-avatar">{initials}</span><div><strong>{user.name}</strong><small>{roleLabels[user.role]}</small></div><button className="cms-icon-button" type="button" disabled={loggingOut} aria-label="Keluar CMS" onClick={async () => { setLoggingOut(true); setError(""); try { await cmsRequest("/api/cms/session", undefined, "DELETE"); router.push("/cms/login"); router.refresh(); } catch (error) { setError((error as Error).message); setLoggingOut(false); } }}><CmsIcon name="logout" size={17} /></button></div></header>
      <main id="cms-main" className="cms-main">{error && <p className="cms-error" role="alert">{error}</p>}{children}<footer className="cms-workspace-footer"><span>Bank Sahabat Sampoerna <i /> Content Studio</span><span>Prototype workspace · Bukan sistem perbankan transaksi</span></footer></main>
    </div>
  </div>;
}
