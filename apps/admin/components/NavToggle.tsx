"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Closes the mobile drawer after a page change. The drawer itself is pure CSS (checkbox #nav-toggle). */
export function NavToggle() {
  const pathname = usePathname();
  useEffect(() => {
    const box = document.getElementById("nav-toggle") as HTMLInputElement | null;
    if (box) box.checked = false;
  }, [pathname]);
  return null;
}
