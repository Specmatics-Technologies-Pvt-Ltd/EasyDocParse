import Link from "next/link";
import type { ReactNode } from "react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-6 ${className}`}>{children}</div>;
}

export function Eyebrow({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <p className={`text-xs font-semibold uppercase tracking-[0.14em] ${dark ? "text-sky-300" : "text-accent"}`}>
      {children}
    </p>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "onDark";
}) {
  const styles = {
    primary: "bg-accent text-white hover:bg-accent-dark",
    secondary: "border border-line bg-white text-ink hover:border-ink",
    onDark: "border border-white/30 text-white hover:bg-white/10",
  }[variant];
  return (
    <Link href={href} className={`inline-flex items-center justify-center rounded-md px-5 py-3 text-sm font-semibold transition-colors ${styles}`}>
      {children}
    </Link>
  );
}

/** Dark banner at the top of inner pages. */
export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <section className="hero-grid">
      <Container className="py-20">
        <Eyebrow dark>{eyebrow}</Eyebrow>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight text-white md:text-5xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">{intro}</p>
      </Container>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <div className="max-w-2xl">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-3 text-3xl font-semibold leading-tight md:text-4xl">{title}</h2>
      {intro ? <p className="mt-4 text-lg leading-relaxed">{intro}</p> : null}
    </div>
  );
}

export function CallToAction({
  title = "Start extracting in minutes",
  text = "Read the quickstart, try a document in the playground, or ask for an API key.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className="hero-grid">
      <Container className="flex flex-col items-start justify-between gap-8 py-16 md:flex-row md:items-center">
        <div className="max-w-xl">
          <h2 className="text-3xl font-semibold text-white">{title}</h2>
          <p className="mt-3 text-slate-300">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/docs">Read the docs</ButtonLink>
          <ButtonLink href="/playground" variant="onDark">Open the playground</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
