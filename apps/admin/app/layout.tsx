import type { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  // <html lang/dir> is set per locale in app/[locale]/layout.tsx
  return children;
}
