"use client";

import Link from "next/link";
import { DirectionIcon } from "./direction-icon";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { BankLink } from "./corporate";

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function ProductTabs({ groups }: { groups: Partial<Record<string, BankLink[]>> }) {
  const entries = Object.entries(groups);
  const [active, setActive] = useState(entries[0]?.[0] ?? "");
  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function syncHash() {
      const match = Object.keys(groups).find((name) => `#${slug(name)}` === window.location.hash);
      setActive(match ?? Object.keys(groups)[0] ?? "");
    }
    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
    };
  }, [groups]);
  function select(name: string) {
    setActive(name);
    window.history.pushState(null, "", `#${slug(name)}`);
  }
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === "ArrowRight" ? (index + 1) % entries.length : event.key === "ArrowLeft" ? (index - 1 + entries.length) % entries.length : event.key === "Home" ? 0 : event.key === "End" ? entries.length - 1 : -1;
    if (next < 0) return;
    event.preventDefault();
    select(entries[next][0]);
    const button = tabs.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next];
    button?.focus();
    button?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  return <div className="product-category-browser">
    <div className="product-category-tabs" ref={tabs} role="tablist" aria-label="Kategori produk dan layanan">{entries.map(([name, links], index) => <button key={name} id={`tab-${slug(name)}`} type="button" role="tab" aria-selected={active === name} aria-controls={`panel-${slug(name)}`} tabIndex={active === name ? 0 : -1} onClick={() => select(name)} onKeyDown={(event) => navigate(event, index)}>{name}<span>{String(links?.length ?? 0).padStart(2, "0")}</span></button>)}</div>
    {entries.map(([name, links]) => <section key={name} id={`panel-${slug(name)}`} className="category-tab-panel" role="tabpanel" aria-labelledby={`tab-${slug(name)}`} hidden={active !== name} tabIndex={0}><div className="category-panel-heading"><h2>{name}</h2><span>{links?.length ?? 0} produk & layanan</span></div><div className="category-product-links">{links?.map((link, index) => { const content = <><span className="category-product-number">{String(index + 1).padStart(2, "0")}</span><span>{link.label}</span><span className="category-product-arrow" aria-hidden="true"><DirectionIcon /></span></>; return link.href.startsWith("/") ? <Link key={link.href} href={link.href}>{content}</Link> : <a key={link.href} href={link.href}>{content}</a>; })}</div></section>)}
  </div>;
}
