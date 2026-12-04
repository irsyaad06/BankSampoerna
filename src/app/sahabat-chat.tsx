"use client";

import Link from "next/link";
import { DirectionIcon } from "./direction-icon";
import { useEffect, useRef, useState, type FormEvent } from "react";

type Message = { role: "assistant" | "user"; text: string; link?: { href: string; label: string } };
function RobotIcon() {
  return <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="7" width="16" height="13" rx="4" /><path d="M12 7V4M2 12v4m20-4v4M9 16h6" /><circle cx="12" cy="3" r="1" /><circle cx="8.5" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="15.5" cy="12" r="1" fill="currentColor" stroke="none" /></svg>;
}
const welcome: Message = { role: "assistant", text: "Halo, Sahabat! 👋 Aku siap bantu kamu menemukan langkah berikutnya. Mau cari tabungan, solusi bisnis, atau layanan digital?" };
const suggestions = ["Cari tabungan", "Pembiayaan usaha", "Layanan digital", "Hubungi petugas"];

function replyTo(text: string): Message {
  if (/pin|otp|password|kata sandi|nomor rekening|kartu kredit/i.test(text)) return { role: "assistant", text: "Demi keamanan, jangan bagikan PIN, OTP, kata sandi, atau data rekening di chat ini. Untuk bantuan terkait akun, hubungi petugas melalui kanal resmi.", link: { href: "/contact", label: "Kanal bantuan resmi" } };
  if (/petugas|manusia|hubungi|bantuan|aduan|blokir|hilang|penipuan/i.test(text)) return { role: "assistant", text: "Butuh bantuan langsung? Temukan kanal pengaduan dan kontak petugas di halaman kontak. Chat demo ini tidak dapat mengakses rekening atau meneruskan percakapan ke petugas.", link: { href: "/contact", label: "Lihat kontak & pengaduan" } };
  if (/tabung|simpanan|deposito|giro|bunga/i.test(text)) return { role: "assistant", text: "Ada pilihan tabungan, giro, dan deposito untuk transaksi harian maupun rencana masa depan. Kamu bisa membandingkan produk dan memeriksa biaya, manfaat, serta ketentuannya di halaman produk.", link: { href: "/product#konsumer", label: "Jelajahi produk simpanan" } };
  if (/usaha|bisnis|pinjam|kredit|biaya|umkm/i.test(text)) return { role: "assistant", text: "Lagi membangun usaha? Jelajahi pilihan pembiayaan untuk usaha mikro, UKM, dan institusi. Ketersediaan, persyaratan, serta persetujuan mengikuti ketentuan bank.", link: { href: "/product#pembiayaan", label: "Temukan pembiayaan usaha" } };
  if (/digital|qris|transfer|mobile|online|aplikasi|bayar/i.test(text)) return { role: "assistant", text: "Sampoerna Digital menyediakan solusi seperti QRIS, virtual account, transfer host-to-host, dan Open Banking untuk mendukung transaksi serta ekosistem bisnismu.", link: { href: "/sampoerna-digital", label: "Kenali solusi digital" } };
  if (/kantor|cabang|lokasi|atm/i.test(text)) return { role: "assistant", text: "Mau berkunjung langsung? Lihat informasi jaringan kantor dan layanan cabang. Periksa kembali alamat serta jam layanan sebelum berangkat, ya.", link: { href: "/office", label: "Temukan jaringan kantor" } };
  if (/kurs|valas|dolar|dollar|usd/i.test(text)) return { role: "assistant", text: "Kamu bisa melihat tabel kurs dan mencoba simulasi konversi di beranda. Angkanya merupakan data snapshot, bukan kurs transaksi real-time.", link: { href: "/#kurs", label: "Lihat kurs & simulasi" } };
  if (/halo|hai|hello|terima kasih|makasih/i.test(text)) return { role: "assistant", text: "Senang bisa menemani! 😊 Ceritakan kebutuhanmu, atau pilih salah satu topik di bawah. Aku bisa bantu menemukan informasi produk, layanan digital, dan jaringan kantor." };
  return { role: "assistant", text: "Aku masih chatbot prototipe dengan jawaban berbasis topik, jadi belum bisa menjawab semua pertanyaan. Coba tanya tentang tabungan, pembiayaan usaha, QRIS, kurs, atau lokasi kantor. Untuk informasi spesifik, petugas bisa membantu.", link: { href: "/contact", label: "Bantuan dari petugas" } };
}

export function SahabatChat() {
  const dialog = useRef<HTMLDialogElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const conversation = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const capsule = useRef<HTMLDivElement>(null);
  const animations = useRef<Animation[]>([]);
  const phase = useRef<"closed" | "opening" | "open" | "closing">("closed");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    animations.current.forEach((animation) => { animation.onfinish = null; animation.cancel(); });
  }, []);
  useEffect(() => { conversation.current?.scrollTo({ top: conversation.current.scrollHeight, behavior: "smooth" }); }, [messages, pending]);

  function stopAnimations() {
    animations.current.forEach((animation) => { animation.onfinish = null; animation.cancel(); });
    animations.current = [];
  }
  function resetContentSize() {
    content.current?.style.removeProperty("width");
    content.current?.style.removeProperty("height");
  }
  function geometry(bounds: DOMRect, radius: string, background: string) {
    return { left: `${bounds.left}px`, top: `${bounds.top}px`, width: `${bounds.width}px`, height: `${bounds.height}px`, borderRadius: radius, backgroundColor: background };
  }
  function open() {
    const panel = dialog.current;
    const button = launcher.current;
    const canvas = content.current;
    if (!panel || !button || !canvas || phase.current !== "closed") return;
    const from = button.getBoundingClientRect();
    const buttonStyle = getComputedStyle(button);
    phase.current = "opening";
    panel.dataset.motion = "opening";
    panel.style.setProperty("--chat-capsule-width", `${from.width}px`);
    panel.style.setProperty("--chat-capsule-height", `${from.height}px`);
    panel.showModal();
    setIsOpen(true);
    const target = panel.getBoundingClientRect();
    const panelStyle = getComputedStyle(panel);
    const end = geometry(target, panelStyle.borderRadius, panelStyle.backgroundColor);
    canvas.style.width = `${panel.clientWidth}px`;
    canvas.style.height = `${panel.clientHeight}px`;
    function finish() {
      phase.current = "open";
      panel!.dataset.motion = "open";
      resetContentSize();
      stopAnimations();
      conversation.current?.scrollTo({ top: conversation.current.scrollHeight, behavior: "instant" });
      input.current?.focus({ preventScroll: true });
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !panel.animate) { finish(); return; }
    const shell = panel.animate([geometry(from, `${from.height / 2}px`, buttonStyle.backgroundColor), end], { duration: 480, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "both" });
    const reveal = canvas.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 230, delay: 190, easing: "ease-out", fill: "both" });
    animations.current = [shell, reveal];
    if (capsule.current) animations.current.push(capsule.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: "both" }));
    shell.onfinish = finish;
  }
  function close() {
    const panel = dialog.current;
    const button = launcher.current;
    if (!panel || !button || phase.current === "closed" || phase.current === "closing") return;
    const from = panel.getBoundingClientRect();
    const to = button.getBoundingClientRect();
    const panelStyle = getComputedStyle(panel);
    const start = geometry(from, panelStyle.borderRadius, panelStyle.backgroundColor);
    const contentOpacity = content.current ? getComputedStyle(content.current).opacity : "1";
    stopAnimations();
    phase.current = "closing";
    panel.dataset.motion = "closing";
    function finish() {
      panel!.close();
      stopAnimations();
      resetContentSize();
      phase.current = "closed";
      panel!.dataset.motion = "closed";
      setIsOpen(false);
      button!.focus({ preventScroll: true });
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !panel.animate) { finish(); return; }
    const shell = panel.animate([start, geometry(to, `${to.height / 2}px`, getComputedStyle(button).backgroundColor)], { duration: 330, easing: "cubic-bezier(.65, 0, .35, 1)", fill: "both" });
    animations.current = [shell];
    if (content.current) animations.current.push(content.current.animate([{ opacity: contentOpacity }, { opacity: 0 }], { duration: 110, fill: "both" }));
    if (capsule.current) animations.current.push(capsule.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 100, delay: 220, fill: "both" }));
    shell.onfinish = finish;
  }
  function send(text: string) {
    const value = text.trim();
    if (!value || pending) return;
    setMessages((previous) => [...previous, { role: "user", text: value }]);
    setDraft("");
    setPending(true);
    timer.current = setTimeout(() => {
      setMessages((previous) => [...previous, replyTo(value)]);
      setPending(false);
      if (phase.current === "open") input.current?.focus({ preventScroll: true });
    }, 600);
  }
  function submit(event: FormEvent) { event.preventDefault(); send(draft); }

  return <>
    <button ref={launcher} type="button" className="floating-help chat-launcher" aria-label="Buka chatbot Sahabat" aria-haspopup="dialog" aria-controls="sahabat-chat-window" aria-expanded={isOpen} data-chat-active={isOpen || undefined} onClick={open}><span className="chat-launcher-icon"><RobotIcon /></span><span>Tanya Sahabat</span><span className="chat-launcher-dot" /></button>
    <dialog ref={dialog} id="sahabat-chat-window" className="sahabat-chat" aria-labelledby="chat-title" onCancel={(event) => { event.preventDefault(); close(); }} onClick={(event) => { if (event.target === event.currentTarget) { const bounds = event.currentTarget.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close(); } }}>
      <div ref={capsule} className="chat-morph-capsule" aria-hidden="true"><span className="chat-launcher-icon"><RobotIcon /></span><span>Tanya Sahabat</span><span className="chat-launcher-dot" /></div>
      <div ref={content} className="chat-window-content">
      <header className="chat-heading"><span className="chat-avatar" aria-hidden="true"><RobotIcon /></span><div><h2 id="chat-title">Sahabat kamu.</h2><p><i />Asisten virtual · Demo</p></div><button type="button" className="chat-close-button" aria-label="Tutup chatbot" onClick={close}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button></header>
      <div className="chat-notice">Ruang demo, bukan layanan nasabah resmi. Jangan kirim PIN, OTP, atau data pribadi.</div>
      <div ref={conversation} className="chat-conversation" role="log" aria-label="Percakapan dengan Sahabat" aria-live="polite" aria-relevant="additions"><span className="chat-date">LANGKAH BARU, DIMULAI DARI SAPA.</span>{messages.map((message, index) => <div key={index} className={`chat-message ${message.role}`}><span className="chat-sender">{message.role === "assistant" ? "SAHABAT" : "KAMU"}</span><p>{message.text}</p>{message.link && <Link href={message.link.href} onClick={close}>{message.link.label}<span><DirectionIcon /></span></Link>}</div>)}{pending && <div className="chat-typing" role="status"><span /><span /><span /><span className="chat-typing-label">Sahabat sedang mengetik</span></div>}</div>
      <div className="chat-suggestions" aria-label="Pertanyaan cepat">{suggestions.map((text) => <button key={text} type="button" disabled={pending} onClick={() => send(text)}>{text}<span><DirectionIcon /></span></button>)}</div>
      <form className="chat-compose" onSubmit={submit}><input ref={input} aria-label="Pesan untuk Sahabat" placeholder="Ceritakan kebutuhanmu…" value={draft} maxLength={500} onChange={(event) => setDraft(event.target.value)} /><button type="submit" aria-label="Kirim pesan" disabled={pending || !draft.trim()}><DirectionIcon direction="up" /></button></form>
      <p className="chat-disclaimer">Jawaban simulasi berbasis topik · Bukan nasihat finansial</p>
      </div>
    </dialog>
  </>;
}
