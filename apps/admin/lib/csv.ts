/** Builds a CSV with ";" separators (Excel's default in French/Arabic locales). Quotes every cell and neutralises spreadsheet formulas. */
export function buildCsv(header: string[], rows: (string | number)[][]): string {
  const cell = (v: string | number) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  return [header, ...rows].map((r) => r.map(cell).join(";")).join("\r\n");
}
