"use client";
import Image from "../../skeleton-image";
import { DirectionIcon } from "../../direction-icon";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CmsIcon } from "../components/icons";
import { cmsRequest } from "../components/request";
import { roleLabels, type CmsRole } from "@/lib/cms/types";

export function LoginForm({ demo, configured, accounts, demoPassword }: { demo: boolean; configured: boolean; accounts: { email: string; role: CmsRole; name: string }[]; demoPassword?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState(""), [password, setPassword] = useState(""), [showPassword, setShowPassword] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState("");
  return <main className="cms-login">
    <section className="cms-login-story">
      <Link href="/" className="cms-login-logo"><Image src="/logo_bs.png" alt="Bank Sahabat Sampoerna" width={170} height={58} /></Link>
      <div><span className="cms-eyebrow">SAMPOERNA CONTENT STUDIO</span><h1>Setiap cerita.<br /><em>Dikelola berarti.</em></h1><p>Satu ruang untuk menjaga kualitas, konsistensi, dan tata kelola pengalaman digital Bank Sampoerna.</p><div className="cms-login-principles"><span><CmsIcon name="file" />Kelola konten</span><span><CmsIcon name="review" />Review berlapis</span><span><CmsIcon name="history" />Jejak perubahan</span></div></div>
      <p className="cms-login-caption">EDITORIAL WORKSPACE <span>DESIGNED FOR CLARITY.</span></p>
    </section>
    <section className="cms-login-panel">
      <div className="cms-login-box">
        <span className="cms-login-lock"><CmsIcon name="lock" size={24} /></span><p className="cms-eyebrow">SELAMAT DATANG KEMBALI</p><h2>Masuk ke workspace.</h2><p>Gunakan akun editorial Anda untuk melanjutkan.</p>
        {!configured && <div className="cms-error">Kredensial produksi belum dikonfigurasi. Administrator perlu menetapkan empat kata sandi peran di environment server.</div>}
        <form onSubmit={async (event) => { event.preventDefault(); setError(""); setBusy(true); try { await cmsRequest("/api/cms/session", { email, password }); router.push("/cms"); router.refresh(); } catch (error) { setError((error as Error).message); } finally { setBusy(false); } }}>
          <label>Email<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@sampoerna.local" required /></label>
          <label>Kata sandi<div className="cms-password-field"><input type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Masukkan kata sandi" required /><button type="button" aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} onClick={() => setShowPassword(!showPassword)}><CmsIcon name="eye" size={17} /></button></div></label>
          {error && <p className="cms-error" role="alert">{error}</p>}
          <button className="cms-button cms-primary" type="submit" disabled={busy || !configured}>{busy ? "Memverifikasi…" : "Masuk workspace"}<CmsIcon name="arrow" size={17} /></button>
        </form>
        {demo && <div className="cms-demo-access"><div><span>AKSES DEMO LOKAL</span><span>4 PERAN TERPISAH</span></div><p>Pilih peran untuk mengisi kredensial demo, lalu klik masuk.</p><div className="cms-demo-roles">{accounts.map((account) => <button type="button" key={account.role} onClick={() => { setEmail(account.email); setPassword(demoPassword || ""); setError(""); }}><CmsIcon name={account.role === "editor" ? "file" : account.role === "reviewer" ? "review" : account.role === "publisher" ? "campaign" : "shield"} size={16} />{roleLabels[account.role]}</button>)}</div><small>Kredensial demo hanya tersedia pada development. Jangan gunakan data nasabah atau kata sandi asli.</small></div>}
        <p className="cms-login-security"><CmsIcon name="shield" size={15} />Akses terbatas. Aktivitas tercatat dalam audit trail.</p>
      </div>
      <Link className="cms-return-site" href="/"><DirectionIcon direction="left" /> Kembali ke website</Link>
    </section>
  </main>;
}
