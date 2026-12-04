import { contact } from "./corporate";
import { DirectionIcon } from "./direction-icon";

const destination = "Sampoerna Strategic Square, Jl. Jend. Sudirman Kav. 45, Jakarta 12930";
const mapQuery = encodeURIComponent(destination);

export function OfficeMap() {
  return <section className="office-map-section" aria-label="Lokasi kantor pusat Bank Sahabat Sampoerna">
    <div className="office-map-info"><span className="mono-label">TEMUI KAMI / JAKARTA</span><h2>Lebih dekat.<br />Datang dan berbincang.</h2><p>Kantor pusat PT Bank Sahabat Sampoerna</p><address>{contact}</address><a className="map-directions" href={`https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`} target="_blank" rel="noopener noreferrer">Petunjuk arah <span aria-hidden="true"><DirectionIcon /></span></a><span className="map-provider-note">Peta oleh Google Maps. Petunjuk arah dibuka di tab baru.</span></div>
    <div className="office-map-frame"><iframe title="Peta Sampoerna Strategic Square, kantor pusat Bank Sahabat Sampoerna" src={`https://maps.google.com/maps?q=${mapQuery}&z=16&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /><div className="office-map-fallback"><span>Sampoerna Strategic Square · Jakarta</span><a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noopener noreferrer">Lihat di Google Maps <DirectionIcon /></a></div></div>
  </section>;
}
