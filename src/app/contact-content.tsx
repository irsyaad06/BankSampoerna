import Link from "next/link";
import { DirectionIcon } from "./direction-icon";
import { LandingIcon } from "./landing-icons";
import { contact } from "./corporate";
import { OfficeMap } from "./office-map";

const steps = [
  { title: "Sampaikan pengaduan", body: "Sampaikan pengaduan melalui salah satu sarana yang disediakan Bank Sahabat Sampoerna." },
  { title: "Penerimaan & identifikasi", body: "Petugas menerima dan mengidentifikasi pengaduan, serta memverifikasi dokumen pendukung yang disampaikan nasabah." },
  { title: "Proses & tindak lanjut", body: "Petugas mencatat pengaduan pada sistem bank sebagai proses administratif dan berkoordinasi dengan pihak internal untuk tindak lanjut." },
  { title: "Tanggapan dari bank", body: "Bank memberikan solusi dan tanggapan atas pengaduan nasabah." },
  { title: "Penyelesaian pengaduan", body: "Jika nasabah sepakat dengan solusi yang diberikan, pengaduan dianggap selesai. Jika tidak sepakat, nasabah dapat mengajukan penyelesaian melalui LAPS Sektor Jasa Keuangan atau mengajukan tiket pengaduan baru kepada bank." },
];
const requirements = ["Nomor rekening / NIK KTP", "Nama lengkap sesuai KTP", "Nomor handphone", "Kronologi permasalahan yang diadukan", "Dokumen pendukung sesuai jenis pengaduan dan/atau permintaan yang disampaikan"];
const rejections = ["Persyaratan dokumen pendukung tidak dapat dilengkapi sesuai waktu yang ditetapkan.", "Pengaduan sebelumnya telah diselesaikan oleh Bank Sahabat Sampoerna sesuai peraturan OJK.", "Pengaduan tidak terkait kerugian dan/atau potensi kerugian materiel, wajar, dan secara langsung sebagaimana tercantum dalam perjanjian dan/atau dokumen transaksi keuangan.", "Pengaduan tidak terkait transaksi keuangan, layanan, atau laporan yang dikeluarkan oleh Bank Sahabat Sampoerna."];

export function ContactContent() {
  return <div className="contact-content">
    <section className="contact-company"><div><p className="mono-label">SAHABAT YANG SIAP MENDENGAR</p><h2>PT Bank Sahabat Sampoerna</h2><p>{contact}</p></div><div className="contact-company-actions"><a href="tel:1500035">1500 035 <span><DirectionIcon /></span></a><a href="mailto:info@banksampoerna.com">info@banksampoerna.com <DirectionIcon /></a></div></section>
    <section className="contact-section" aria-labelledby="contact-channels"><p className="mono-label">01 / MEDIA PENYAMPAIAN</p><h2 id="contact-channels">Pilih cara paling nyaman.</h2><p className="contact-intro">Sesuai ketentuan regulator, Bank Sahabat Sampoerna menyediakan berbagai sarana untuk menyampaikan pengaduan nasabah.</p><div className="contact-channel-grid">
      <a href="tel:1500035" className="contact-channel"><span className="contact-channel-icon"><LandingIcon name="phone" /></span><h3>Call Center</h3><p>Hubungi call center</p><strong>1500 035</strong><span className="contact-channel-link">Telepon sekarang <DirectionIcon /></span></a>
      <Link href="/office" className="contact-channel"><span className="contact-channel-icon"><LandingIcon name="pin" /></span><h3>Cabang</h3><p>Datangi kantor cabang Bank Sampoerna terdekat.</p><span className="contact-channel-link">Temukan kantor <DirectionIcon /></span></Link>
      <div className="contact-channel"><span className="contact-channel-icon"><LandingIcon name="globe" /></span><h3>Media sosial</h3><a href="https://www.instagram.com/banksampoerna/">Instagram · @banksampoerna <DirectionIcon /></a><a href="https://twitter.com/BankSampoerna">X · @BankSampoerna <DirectionIcon /></a><a href="https://www.facebook.com/banksahabatsampoerna/">Facebook · Bank Sampoerna <DirectionIcon /></a></div>
      <a href="mailto:complainthandling.bss@banksampoerna.com" className="contact-channel"><span className="contact-channel-icon"><LandingIcon name="mail" /></span><h3>E-mail</h3><p>Kirim pengaduan melalui email resmi.</p><strong className="contact-email">complainthandling.bss@banksampoerna.com</strong><span className="contact-channel-link">Tulis email <DirectionIcon /></span></a>
      <a href="https://www.banksampoerna.com/contact" className="contact-channel"><span className="contact-channel-icon"><LandingIcon name="globe" /></span><h3>Website</h3><p>Sampaikan pesan melalui halaman kontak resmi bank.</p><span className="contact-channel-link">Buka website resmi <DirectionIcon /></span></a>
    </div><p className="contact-safety">Jangan bagikan PIN, OTP, kata sandi, atau dokumen identitas di chatbot demo maupun komentar publik media sosial. Gunakan kanal resmi untuk verifikasi dan dokumen pengaduan.</p></section>
    <section className="contact-section" id="pengaduan-1"><p className="mono-label">02 / CARA PENANGANAN PENGADUAN</p><h2>Lima langkah. Satu penyelesaian.</h2><div className="complaint-steps">{steps.map((step, index) => <article key={step.title}><span className="complaint-step-number">{String(index + 1).padStart(2, "0")}</span><div><span className="mono-label">LANGKAH {index + 1}</span><h3>{step.title}</h3><p>{step.body}</p>{index === 4 && <a href="https://lapssjk.id/">Kenali LAPS Sektor Jasa Keuangan <DirectionIcon /></a>}</div></article>)}</div></section>
    <div className="complaint-requirement-grid"><section className="complaint-requirements"><p className="mono-label">03 / PERSYARATAN PENYAMPAIAN PENGADUAN</p><h2>Siapkan sebelum melapor.</h2><ul>{requirements.map((item) => <li key={item}>{item}</li>)}</ul><p className="contact-intro">Sampaikan data dan dokumen hanya melalui kanal resmi bank. Halaman prototipe ini tidak menerima atau menyimpan pengaduan.</p></section><section className="complaint-rejections"><p className="mono-label">04 / KETENTUAN PENANGANAN</p><h2>Ketahui ketentuannya.</h2><p>Bank Sahabat Sampoerna berhak menolak untuk menangani pengaduan nasabah jika:</p><ol>{rejections.map((item) => <li key={item}>{item}</li>)}</ol></section></div>
    <OfficeMap />
    <div className="contact-source"><span>Informasi diringkas dari halaman kontak resmi PT Bank Sahabat Sampoerna. Prosedur dan ketentuan terbaru mengikuti sumber resmi.</span></div>
  </div>;
}
