"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export type NavItem = { href: string; label: string; icon: ReactNode };

/** Bottom bar on phones, sidebar on desktop. The active item follows the current path. */
export function SideNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return (
    <>
      {items.map((it) => {
        const active = it.href === "/" ? path === "/" : path.startsWith(it.href);
        return (
          <Link key={it.href} href={it.href} className="nav-item" aria-current={active ? "page" : undefined}>
            {it.icon}
            <span>{it.label}</span>
          </Link>
        );
      })}
    </>
  );
}
