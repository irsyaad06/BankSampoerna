import Image from "./skeleton-image";
import type { ContentBlock } from "@/lib/cms/types";

/** Shared by the public renderer and CMS preview; no raw HTML is accepted. */
export function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return <>{blocks.map((block, index) => {
    if (block.type === "heading") return <h2 key={index}>{block.text}</h2>;
    if (block.type === "paragraph") return <p key={index}>{block.text}</p>;
    if (block.type === "quote") return <blockquote className="article-quote" key={index}><p>{block.text}</p>{block.attribution && <cite>{block.attribution}</cite>}</blockquote>;
    if (block.type === "image") return <figure className="article-inline-image" key={index}><div><Image src={block.src} alt={block.alt} fill sizes="(max-width: 760px) 100vw, 900px" unoptimized /></div>{block.caption && <figcaption>{block.caption}</figcaption>}</figure>;
    if (block.type === "list") {
      const List = block.ordered ? "ol" : "ul";
      return <List key={index}>{block.items.map((item, i) => <li key={i}>{item}</li>)}</List>;
    }
    if (block.type === "table") return <div key={index} className="source-table-wrap" tabIndex={0} role="region" aria-label={`Tabel informasi ${index + 1}`}><table><tbody>{block.rows.map((row, n) => <tr key={n}>{row.map((cell, i) => cell.header ? <th key={i} colSpan={cell.colSpan} rowSpan={cell.rowSpan} scope={n === 0 ? "col" : "row"}>{cell.text}</th> : <td key={i} colSpan={cell.colSpan} rowSpan={cell.rowSpan}>{cell.text}</td>)}</tr>)}</tbody></table></div>;
    return null;
  })}</>;
}
