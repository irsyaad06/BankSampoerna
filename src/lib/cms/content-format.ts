import type { ContentBlock } from "./types";

export function blocksToText(blocks: ContentBlock[]) {
  return blocks.map((block) => {
    if (block.type === "heading") return `## ${block.text}`;
    if (block.type === "paragraph") return block.text;
    if (block.type === "quote") return `> ${block.text}${block.attribution ? `\n> — ${block.attribution}` : ""}`;
    if (block.type === "image") return `![${block.alt}](${block.src})${block.caption ? `\n${block.caption}` : ""}`;
    if (block.type === "list") return block.items.map((item, index) => `${block.ordered ? `${index + 1}.` : "-"} ${item}`).join("\n");
    if (block.type === "table") return block.rows.map((row) => `| ${row.map((cell) => cell.text.replace(/\|/g, "/")).join(" | ")} |`).join("\n");
    return "";
  }).join("\n\n");
}

export function textToBlocks(text: string): ContentBlock[] {
  return text.split(/\n\s*\n/).flatMap((section): ContentBlock[] => {
    const lines = section.trim().split("\n").filter(Boolean);
    if (!lines.length) return [];
    if (lines.every((line) => line.trim().startsWith("|"))) {
      const rows = lines.filter((line) => !/^\|[\s:|-]+\|$/.test(line.trim())).map((line, index) => line.trim().replace(/^\||\|$/g, "").split("|").map((text) => ({ text: text.trim(), header: index === 0, colSpan: 1, rowSpan: 1 })));
      return [{ type: "table", rows }];
    }
    if (lines.every((line) => /^[-*]\s|^\d+\.\s/.test(line))) return [{ type: "list", ordered: /^\d+\./.test(lines[0]), items: lines.map((line) => line.replace(/^([-*]|\d+\.)\s+/, "")) }];
    return lines.map((line) => /^#{1,4}\s/.test(line) ? { type: "heading" as const, text: line.replace(/^#{1,4}\s+/, "") } : { type: "paragraph" as const, text: line.trim() });
  });
}
