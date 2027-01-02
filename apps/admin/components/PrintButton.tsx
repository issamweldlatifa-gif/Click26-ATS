"use client";

/** Opens the browser print dialog. "Save as PDF" is the PDF export. */
export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" className="btn no-print" onClick={() => window.print()}>
      {label}
    </button>
  );
}
