import Image from "./skeleton-image";
import { DirectionIcon } from "./direction-icon";
import Link from "next/link";
import { snapshotDate, type SourcePage } from "./source-content";
import { DocumentLibrary } from "./document-library";
import { ContentBlocks } from "./content-blocks";

export function SourceArticle({ source, displayTitle }: { source: SourcePage; displayTitle?: string }) {
  const isStory = source.path.startsWith("/news/detail/") || source.path.startsWith("/kepedulian-sosial/");
  const photo = isStory ? source.images.find((image) => /\/(news|social|csr|kepedulian)/i.test(image.url)) ?? source.images[0] : undefined;
  const documentLabels = new Set(source.documents.map((document) => document.label));
  const relatedStart = isStory ? source.blocks.findIndex((block) => block.type === "heading" && /^(berita lainnya|artikel lainnya|baca juga)$/i.test(block.text)) : -1;
  const bodyBlocks = relatedStart >= 0 ? source.blocks.slice(0, relatedStart) : source.blocks;
  const blocks = bodyBlocks.filter((block) => !("text" in block && (documentLabels.has(block.text) || block.type === "heading" && block.text === displayTitle)));
  const showSourceImages = !isStory && source.images.length > 0 && !source.blocks.some((block) => block.type === "paragraph" && block.text.length > 160);
  return <article className="source-article">
    <div className="source-snapshot"><span className="source-snapshot-dot" /><span>SNAPSHOT SUMBER · {snapshotDate(source)}</span><span>INFORMASI BANK SAMPOERNA</span></div>
    {photo && <div className="source-story-photo"><Image src={photo.url} alt={photo.alt || source.title} fill sizes="(max-width: 760px) 100vw, 900px" unoptimized /></div>}
    {source.model?.template === "people" ? <><div className="source-prose"><ContentBlocks blocks={blocks} /></div>{[...new Set(source.entries?.map((entry) => entry.group || "Manajemen"))].map((group) => <section className="people-group" key={group}><h2>{group}</h2><div className="people-collection">{source.entries?.filter((entry) => (entry.group || "Manajemen") === group).map((entry) => <article key={entry.id}>{entry.image && <div><Image src={entry.image} alt={entry.imageAlt} fill sizes="(max-width: 760px) 100vw, 300px" unoptimized /></div>}<h3>{entry.title}</h3><p>{entry.description}</p></article>)}</div></section>)}</> : <div className="source-prose"><ContentBlocks blocks={blocks} /></div>}
    {showSourceImages && source.model?.mode !== "collection" && <div className="source-image-gallery">{source.images.map((image, index) => <a key={image.url} href={image.url} target="_blank" rel="noopener noreferrer" aria-label={`Perbesar ${image.alt || `gambar ${index + 1} ${displayTitle || source.title}`} (tab baru)`}><Image src={image.url} alt={image.alt || `Informasi ${displayTitle || source.title}, gambar ${index + 1}`} fill sizes="(max-width: 760px) 100vw, 50vw" unoptimized /><span aria-hidden="true"><DirectionIcon /></span></a>)}</div>}
    {source.documents.length > 0 && <section className="source-documents"><p className="mono-label">DOKUMEN PENDUKUNG</p><h2>Informasi untuk dipelajari.</h2><DocumentLibrary documents={source.documents} /></section>}
    <div className="source-notice"><p>Konten ini adalah snapshot untuk prototipe. Suku bunga, biaya, periode program, dan ketentuan dapat berubah. Periksa ketentuan terbaru sebelum melakukan transaksi.</p><Link href="/contact">Tanyakan kepada Sahabat <span aria-hidden="true"><DirectionIcon /></span></Link></div>
  </article>;
}
