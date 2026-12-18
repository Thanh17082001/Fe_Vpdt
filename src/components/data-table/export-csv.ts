import type { ExportColumn } from "./types";

/**
 * Saves CSV text as a file. The UTF-8 BOM in front makes Excel open Vietnamese text correctly;
 * a BOM already at the start is not doubled.
 */
export function downloadCsv(fileName: string, csv: string): void {
  const content = csv.startsWith("\uFEFF") ? csv : `\uFEFF${csv}`;
  const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

/** Downloads rows as `<fileName>.csv`. */
export function exportCsv<T>(fileName: string, columns: ExportColumn<T>[], rows: T[]): void {
  const escape = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
  const lines = [
    columns.map((c) => escape(c.header)).join(","),
    ...rows.map((row) => columns.map((c) => escape(c.value(row))).join(",")),
  ];
  downloadCsv(`${fileName}.csv`, lines.join("\r\n"));
}
