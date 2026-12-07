import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DetailHero, DocMock, FieldList } from "@/components/blocks";
import { CodeBlock } from "@/components/Code";
import { Reveal } from "@/components/motion";
import { ButtonLink, CallToAction, Container, SectionHeading } from "@/components/ui";
import { presetDetails, presets, product, useCases } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => presets.map((preset) => ({ slug: preset.name }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const preset = presets.find((item) => item.name === slug);
  return preset ? { title: `${preset.title} extraction API`, description: preset.summary } : {};
}

export default async function PresetPage({ params }: Props) {
  const { slug } = await params;
  const preset = presets.find((item) => item.name === slug);
  const detail = presetDetails[slug];
  if (!preset || !detail) notFound();
  const related = useCases.filter((useCase) => useCase.presets.includes(slug));
  const request = `curl ${product.apiBase}/v1/extract \\\n  -H "Authorization: Bearer $EASYDOCPARSE_API_KEY" \\\n  -F file=@document.pdf \\\n  -F schema=${preset.name}`;

  return (
    <>
      <DetailHero
        trail={[{ href: "/presets", label: "Document types" }, { label: preset.title }]}
        eyebrow={`${preset.name}@${preset.version}`}
        title={`${preset.title} extraction`}
        intro={detail.intro}
      >
        <ButtonLink href="/playground">Try it in the playground</ButtonLink>
        <ButtonLink href="/docs" variant="onDark">Read the docs</ButtonLink>
      </DetailHero>

      <Container className="py-20">
        <Reveal>
          <SectionHeading eyebrow="Example" title="A document in, structured data out" />
        </Reveal>
        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal><DocMock lines={detail.doc} /></Reveal>
          <Reveal delay={120} className="min-w-0 space-y-4">
            <CodeBlock title="Request" code={request} />
            <CodeBlock title="data" code={detail.sample} />
          </Reveal>
        </div>
      </Container>

      <section className="border-y border-line bg-mist">
        <Container className="grid gap-12 py-20 lg:grid-cols-2">
          <Reveal>
            <SectionHeading eyebrow="Document knowledge" title={`What the preset knows about a ${preset.title.toLowerCase()}`} />
            <ul className="mt-8 space-y-4">
              {detail.knows.map((point) => (
                <li key={point} className="flex gap-3 leading-relaxed">
                  <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {point}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={120}>
            <div className="rounded-lg border border-line bg-white p-7">
              <h2 className="text-xl font-semibold">Consistency checks</h2>
              {detail.checks.length > 0 ? (
                <ul className="mt-5 space-y-4">
                  {detail.checks.map((check) => (
                    <li key={check.code}>
                      <p className="font-mono text-[13px] text-ink">{check.code}</p>
                      <p className="mt-1 text-sm leading-relaxed">{check.text}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm leading-relaxed">
                  This document type has no arithmetic to verify, so it returns no warnings. Every value still comes
                  with its source.
                </p>
              )}
              <h2 className="mt-8 text-xl font-semibold">Commonly used for</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {detail.usedFor.map((use) => (
                  <li key={use} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
                    {use}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </Container>
      </section>

      <Container className="py-20">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            eyebrow="Fields"
            title="Everything this preset returns"
            intro="Every field is always present. A value that is not in the document is null."
          />
          <div className="rounded-lg border border-line p-6">
            <FieldList fields={preset.fields} />
          </div>
        </div>
      </Container>

      {related.length > 0 ? (
        <section className="border-t border-line bg-mist">
          <Container className="py-16">
            <h2 className="text-2xl font-semibold">Use cases for this document type</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {related.map((useCase) => (
                <Link key={useCase.slug} href={`/use-cases/${useCase.slug}`} className="lift rounded-lg border border-line bg-white p-6">
                  <h3 className="text-lg font-semibold">{useCase.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed">{useCase.short}</p>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      ) : null}
      <CallToAction />
    </>
  );
}
