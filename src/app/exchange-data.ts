import type { ExchangeRate } from "./bank-tools";
import { getSourcePage } from "./source-content";

export function getExchangeSnapshot(): { rates: ExchangeRate[]; updatedAt: string } {
  const source = getSourcePage("/");
  const table = source?.blocks.find((block) => block.type === "table" && block.rows.some((row) => row[0]?.text === "USD"));
  const rates: ExchangeRate[] = table?.type === "table" ? table.rows.flatMap((row) => {
    if (row.length !== 5 || !/^[A-Z]{3}$/.test(row[0].text)) return [];
    const values = row.slice(1).map((cell) => Number(cell.text.replace(/\./g, "").replace(",", ".")));
    if (values.some((value) => !Number.isFinite(value) || value <= 0)) return [];
    return [[row[0].text, values[0], values[1], values[2], values[3]] as ExchangeRate];
  }) : [];
  const timestamp = source?.blocks.find((block) => block.type === "paragraph" && block.text.startsWith("Terakhir diperbarui pada"));
  return { rates, updatedAt: timestamp?.type === "paragraph" ? timestamp.text.replace(/\s*Kurs jual dan beli dari sisi bank.*$/, "") : "Tanggal kurs belum tersedia dari sumber." };
}
