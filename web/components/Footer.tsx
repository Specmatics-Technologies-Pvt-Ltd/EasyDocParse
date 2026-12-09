import Link from "next/link";
import { IndiaFlag } from "@/components/IndiaFlag";
import { GitHubMark, Logo } from "@/components/Logo";
import { competitors } from "@/lib/compare";
import { capabilities, docPages, presets, product, useCases } from "@/lib/content";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/product", label: "Overview" },
      ...capabilities.map((c) => ({ href: `/product/${c.slug}`, label: c.title })),
      { href: "/playground", label: "Playground" },
      { href: "/pricing", label: "Pricing" },
      { href: "/roadmap", label: "Roadmap" },
    ],
  },
  { title: "Document types", links: presets.map((p) => ({ href: `/presets/${p.name}`, label: p.title })) },
  { title: "Use cases", links: useCases.map((u) => ({ href: `/use-cases/${u.slug}`, label: u.title })) },
  {
    title: "Developers",
    links: docPages.map((d) => ({ href: d.slug ? `/docs/${d.slug}` : "/docs", label: d.title })),
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/accuracy", label: "Accuracy" },
      { href: "/compare", label: "Compare" },
      ...competitors.map((c) => ({ href: `/compare/${c.slug}`, label: `vs ${c.name}` })),
      { href: "/security", label: "Security and data" },
      { href: "/contact", label: "Contact" },
      { href: "/terms", label: "Terms of service" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/refunds", label: "Refunds and cancellation" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-white text-sm">
      <div className="mx-auto w-full max-w-6xl px-6 py-14">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_3fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs leading-relaxed">{product.description}</p>
            <p className="mt-4">
              A product of{" "}
              <a href={product.parent.url} className="font-medium text-ink underline-offset-4 hover:underline">
                {product.parent.name}
              </a>
            </p>
            <p className="mt-2 flex items-center gap-2">
              <IndiaFlag />
              Based in India
            </p>
            <p className="mt-2">
              <a href={`mailto:${product.email}`} className="hover:text-accent">{product.email}</a>
            </p>
            <p className="mt-4">
              <a href={product.github} target="_blank" rel="noopener" className="inline-flex items-center gap-2 font-medium text-ink hover:text-accent">
                <GitHubMark />
                Open source on GitHub
              </a>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {columns.map((column) => (
              <div key={column.title}>
                <h2 className="text-sm font-semibold text-ink">{column.title}</h2>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="hover:text-accent">{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-line bg-mist">
        <div className="mx-auto w-full max-w-6xl px-6 py-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2">© 2026 {product.legalName}. Made in India <IndiaFlag className="h-3 w-auto" /></p>
            <p className="flex gap-5">
              <Link href="/terms" className="hover:text-accent">Terms</Link>
              <Link href="/privacy" className="hover:text-accent">Privacy</Link>
              <Link href="/refunds" className="hover:text-accent">Refunds</Link>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
