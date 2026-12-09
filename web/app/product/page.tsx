import type { Metadata } from "next";
import Link from "next/link";
import { Pipeline } from "@/components/blocks";
import { ChecksDemo, SourceExplorer } from "@/components/demos";
import { Reveal } from "@/components/motion";
import { ButtonLink, CallToAction, Container, Eyebrow, PageHero, SectionHeading } from "@/components/ui";
import { capabilities, features, limits, presets } from "@/lib/content";

export const metadata: Metadata = { title: "Document extraction API features", description: "One endpoint that turns PDFs, scans and photos into JSON: eight ready-made document types, your own schemas, a source for every value and checks on the totals." };

export default function ProductPage() {
  return (
    <>
      <PageHero
        eyebrow="Product"
        title="One API between your documents and your data"
        intro="EasyDocParse reads a document as a whole, returns the fields you asked for, shows where each one came from and warns you when something does not add up."
      />
      <Container className="py-20">
        <Reveal>
          <SectionHeading eyebrow="Capabilities" title="Four things every response gives you" />
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <Reveal>
            <Link href="/presets" className="lift flex h-full flex-col rounded-lg border border-line bg-white p-7">
              <h3 className="text-xl font-semibold">Presets for common documents</h3>
              <p className="mt-2 flex-1 leading-relaxed">Eight document types with tested schemas and document knowledge built in.</p>
              <p className="mt-5 flex flex-wrap gap-2">
                {presets.map((preset) => (
                  <span key={preset.name} className="rounded-full bg-mist px-3 py-1 font-mono text-xs text-ink">{preset.name}</span>
                ))}
              </p>
            </Link>
          </Reveal>
          {capabilities.map((capability, index) => (
            <Reveal key={capability.slug} delay={(index + 1) * 60}>
              <Link href={`/product/${capability.slug}`} className="lift flex h-full flex-col rounded-lg border border-line bg-white p-7">
                <h3 className="text-xl font-semibold">{capability.title}</h3>
                <p className="mt-2 flex-1 leading-relaxed">{capability.short}</p>
                <p className="mt-5 text-sm font-semibold text-accent">Learn more</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>

      <section className="hero-grid">
        <Container className="py-20">
          <Eyebrow dark>How it works</Eyebrow>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight text-white md:text-4xl">What happens to a document</h2>
          <div className="mt-10"><Pipeline /></div>
        </Container>
      </section>

      <Container className="space-y-20 py-20">
        <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <SectionHeading eyebrow="Sources" title="Evidence for every value" intro="Point at a field to see the text it was read from." />
            <div className="mt-8"><ButtonLink href="/product/sources" variant="secondary">More about sources</ButtonLink></div>
          </Reveal>
          <Reveal delay={120}><SourceExplorer /></Reveal>
        </div>
        <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <Reveal className="order-2 lg:order-1"><ChecksDemo /></Reveal>
          <Reveal delay={120} className="order-1 lg:order-2">
            <SectionHeading eyebrow="Checks" title="Warnings when figures disagree" intro="Change the total and see what the API tells you." />
            <div className="mt-8"><ButtonLink href="/product/checks" variant="secondary">More about checks</ButtonLink></div>
          </Reveal>
        </div>
      </Container>

      <section className="border-y border-line bg-mist">
        <Container className="py-20">
          <SectionHeading eyebrow="Built for developers" title="Small details that save you time" />
          <div className="mt-10 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <Reveal key={feature.title} delay={(index % 3) * 80}>
                <div className="border-t-2 border-accent pt-5">
                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 leading-relaxed">{feature.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <dl className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {limits.map((limit) => (
              <div key={limit.label} className="rounded-lg border border-line bg-white p-5">
                <dt className="text-sm">{limit.label}</dt>
                <dd className="mt-1 text-lg font-semibold text-ink">{limit.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>
      <CallToAction />
    </>
  );
}
