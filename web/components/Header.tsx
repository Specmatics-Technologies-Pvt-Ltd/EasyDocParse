"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { GitHubMark, Logo } from "@/components/Logo";
import { accessHref, menus, product } from "@/lib/content";

interface MenuLink {
  href: string;
  label: string;
  note?: string;
}

interface Menu {
  key: string;
  label: string;
  href: string;
  intro: string;
  links: MenuLink[];
  allLabel: string;
}

export function Header() {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [signedIn, setSignedIn] = useState(false);

  // Pages are static, so the header asks whether this browser is signed in.
  useEffect(() => {
    let current = true;
    fetch("/auth/session", { cache: "no-store" })
      .then((res) => res.json())
      .then((body) => current && setSignedIn(body.signed_in === true))
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const open = (key: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(key);
  };
  // A short delay lets the pointer travel from the button to the panel without it closing.
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(null), 140);
  };
  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
    setMobileSection(null);
  };
  const isActive = (menu: Menu) => menu.links.some((l) => pathname === l.href) || pathname.startsWith(menu.href);
  const current = menus.find((m) => m.key === openMenu);

  return (
    <header className={`sticky top-0 z-40 border-b bg-white/95 backdrop-blur transition-shadow ${scrolled ? "border-line shadow-[0_6px_24px_-16px_rgba(11,31,51,0.45)]" : "border-line"}`}>
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <Link href="/" aria-label="EasyDocParse home" onClick={closeAll}>
          <Logo />
        </Link>

        <nav className="hidden h-full items-center gap-1 lg:flex" aria-label="Main" onMouseLeave={scheduleClose}>
          {menus.map((menu) => (
            <button
              key={menu.key}
              type="button"
              aria-expanded={openMenu === menu.key}
              aria-controls="mega-panel"
              onMouseEnter={() => open(menu.key)}
              onFocus={() => open(menu.key)}
              onClick={() => setOpenMenu((value) => (value === menu.key ? null : menu.key))}
              className={`relative flex h-full items-center gap-1.5 px-3.5 text-sm font-medium transition-colors hover:text-ink ${
                openMenu === menu.key || isActive(menu) ? "text-ink" : "text-body"
              }`}
            >
              {menu.label}
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className={`transition-transform ${openMenu === menu.key ? "rotate-180" : ""}`}>
                <path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className={`absolute inset-x-3.5 bottom-0 h-0.5 bg-accent transition-opacity ${openMenu === menu.key ? "opacity-100" : "opacity-0"}`} />
            </button>
          ))}
          <Link
            href="/pricing"
            onClick={closeAll}
            onMouseEnter={() => setOpenMenu(null)}
            className={`flex h-full items-center px-3.5 text-sm font-medium transition-colors hover:text-ink ${pathname === "/pricing" ? "text-ink" : "text-body"}`}
          >
            Pricing
          </Link>
          <a href={product.github} target="_blank" rel="noopener" aria-label="Source code on GitHub" onMouseEnter={() => setOpenMenu(null)} className="flex h-full items-center px-3 text-body transition-colors hover:text-ink">
            <GitHubMark size={20} />
          </a>
          {signedIn ? (
            <>
              <Link href="/playground" onClick={closeAll} className={`flex h-full items-center px-3.5 text-sm font-medium transition-colors hover:text-ink ${pathname === "/playground" ? "text-ink" : "text-body"}`}>
                Playground
              </Link>
              <form action="/auth/logout" method="post" className="flex h-full items-center">
                <button type="submit" className="px-3.5 text-sm font-medium text-body transition-colors hover:text-ink">
                  Sign out
                </button>
              </form>
              <a href={accessHref} className="ml-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-dark">
                Dashboard
              </a>
            </>
          ) : (
            <>
              <a href="/signin" className="flex h-full items-center px-3.5 text-sm font-medium text-body transition-colors hover:text-ink">
                Sign in
              </a>
              <a href={accessHref} className="ml-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-dark">
                Get an API key
              </a>
            </>
          )}
        </nav>

        <button
          type="button"
          className="rounded-md border border-line px-3 py-2 text-sm font-medium text-ink lg:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? "Close" : "Menu"}
        </button>
      </div>

      {current ? (
        <div
          id="mega-panel"
          key={current.key}
          className="panel-in absolute inset-x-0 top-full hidden border-b border-line bg-white shadow-[0_24px_40px_-28px_rgba(11,31,51,0.5)] lg:block"
          onMouseEnter={() => open(current.key)}
          onMouseLeave={scheduleClose}
        >
          <div className="mx-auto grid w-full max-w-6xl grid-cols-[1fr_2.4fr] gap-12 px-6 py-9">
            <div>
              <p className="text-xl font-semibold text-ink">{current.label}</p>
              <p className="mt-2 text-sm leading-relaxed">{current.intro}</p>
              <Link href={current.href} onClick={closeAll} className="mt-5 inline-block text-sm font-semibold text-accent hover:underline">
                {current.allLabel}
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-x-8 gap-y-1 xl:grid-cols-3">
              {current.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={closeAll}
                    className={`block rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-mist hover:text-accent ${pathname === link.href ? "text-accent" : "text-ink"}`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      {mobileOpen ? (
        <nav id="mobile-nav" className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-line bg-white px-6 py-4 lg:hidden" aria-label="Mobile">
          <ul className="grid gap-1">
            {menus.map((menu) => (
              <li key={menu.key} className="border-b border-line">
                <button
                  type="button"
                  className="flex w-full items-center justify-between py-3.5 text-base font-semibold text-ink"
                  aria-expanded={mobileSection === menu.key}
                  onClick={() => setMobileSection((value) => (value === menu.key ? null : menu.key))}
                >
                  {menu.label}
                  <span aria-hidden className="text-body">{mobileSection === menu.key ? "−" : "+"}</span>
                </button>
                {mobileSection === menu.key ? (
                  <ul className="fade-in grid gap-1 pb-4">
                    {menu.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} onClick={closeAll} className="block rounded-md px-2 py-2 text-sm text-ink hover:bg-mist">
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
          <Link href="/pricing" onClick={closeAll} className="block border-b border-line py-3.5 text-base font-semibold text-ink">
            Pricing
          </Link>
          <a href={accessHref} className="mt-5 block rounded-md bg-accent px-4 py-3 text-center text-sm font-semibold text-white">
            {signedIn ? "Dashboard" : "Get an API key"}
          </a>
        </nav>
      ) : null}
    </header>
  );
}
