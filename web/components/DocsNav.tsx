"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { docPages } from "@/lib/content";



/** Sidebar for the documentation: a list on wide screens, a scrolling strip on narrow ones. */
export function DocsNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Documentation" className="lg:sticky lg:top-24">
      <p className="hidden text-xs font-semibold uppercase tracking-wide text-body lg:block">Documentation</p>
      <ul className="flex gap-2 overflow-x-auto pb-2 lg:mt-4 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
        {docPages.map((page) => {
          const href = page.slug ? `/docs/${page.slug}` : "/docs";
          const active = pathname === href;
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-md px-3 py-2 text-sm transition-colors ${active ? "bg-accent/10 font-semibold text-accent" : "text-ink hover:bg-mist"}`}
              >
                {page.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
