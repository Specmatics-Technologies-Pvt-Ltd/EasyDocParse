import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DetailHero } from "@/components/blocks";
import { CodeBlock } from "@/components/Code";
import { ChecksDemo, SchemaBuilder, SourceExplorer } from "@/components/demos";
import { Reveal } from "@/components/motion";
import { ButtonLink, CallToAction, Container, SectionHeading } from "@/components/ui";
import { capabilities, customSchemaSample, presetDetails, presets, product, sampleResponse } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => capabilities.map((capability) => ({ slug: capability.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const capability = capabilities.find((item) => item.slug === slug);
  return capability ? { title: capability.title, description: capability.short } : {};
}

export default async function CapabilityPage({ params }: Props) {
  const { slug } = await params;
  const capability = capabilities.find((item) => item.slug === slug);
  if (!capability) notFound();
  const others = capabilities.filter((item) => item.slug !== slug);
  const checked = presets.filter((preset) => preset.hasChecks);

  return (
    <>
      <DetailHero
        trail={[{ href: "/product", label: "Product" }, { label: capability.title }]}
        eyebrow="Product"
        title={capability.title}
        intro={capability.intro}
      >
        <ButtonLink href="/playground">Try it in the playground</ButtonLink>
        <ButtonLink href="/docs" variant="onDark">Read the docs</ButtonLink>
      </DetailHero>

      <Container className="py-20">
        <Reveal>
          <SectionHeading eyebrow="Try it" title={slug === "custom-schemas" ? "Build a schema" : slug === "checks" ? "Change a figure" : "Point at a field"} />
        </Reveal>
        <Reveal delay={100} className="mt-8">
          {slug === "sources" ? <SourceExplorer /> : slug === "checks" ? <ChecksDemo /> : <SchemaBuilder apiBase={product.apiBase} />}
        </Reveal>
      </Container>

      <section className="border-y border-line bg-mist">
        <Container className="py-20">
          <div className="grid gap-x-10 gap-y-10 md:grid-cols-2">
            {capability.points.map((point, index) => (
              <Reveal key={point.title} delay={(index % 2) * 80}>
                <div className="border-t-2 border-accent pt-5">
                  <h2 className="text-xl font-semibold">{point.title}</h2>
                  <p className="mt-2 leading-relaxed">{point.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-20">
        {slug === "checks" ? (
          <>
            <SectionHeading eyebrow="Reference" title="Checks by document type" />
            <div className="mt-8 overflow-x-auto rounded-lg border border-line">
              <table className="w-full text-left text-sm">
                <thead className="bg-mist text-xs uppercase tracking-wide">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Document type</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Warning code</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Raised when</th>
                  </tr>
                </thead>
                <tbody>
                  {checked.flatMap((preset) =>
                    presetDetails[preset.name]!.checks.map((check) => (
                      <tr key={preset.name + check.code} className="border-t border-line align-top">
                        <td className="px-4 py-3"><Link href={`/presets/${preset.name}`} className="font-medium text-accent hover:underline">{preset.title}</Link></td>
                        <td className="px-4 py-3 font-mono text-[13px] text-ink">{check.code}</td>
                        <td className="px-4 py-3">{check.text}</td>
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="grid items-start gap-12 lg:grid-cols-2">
            <SectionHeading
              eyebrow="In the API"
              title={slug === "sources" ? "Sources in the response" : "A custom schema in a request"}
              intro={slug === "sources" ? "The sources object is keyed by field path. Each entry has the page and the source text." : "Send your fields as the schema. Everything else about the request and response stays the same."}
            />
            <div className="min-w-0">
              <CodeBlock title={slug === "sources" ? "Response" : "Request"} code={slug === "sources" ? sampleResponse : customSchemaSample} />
            </div>
          </div>
        )}
      </Container>

      <section className="border-t border-line bg-mist">
        <Container className="py-16">
          <h2 className="text-2xl font-semibold">Keep exploring</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {others.map((item) => (
              <Link key={item.slug} href={`/product/${item.slug}`} className="lift rounded-lg border border-line bg-white p-6">
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed">{item.short}</p>
              </Link>
            ))}
            <Link href="/presets" className="lift rounded-lg border border-line bg-white p-6">
              <h3 className="text-lg font-semibold">Document types</h3>
              <p className="mt-2 text-sm leading-relaxed">Eight presets with tested schemas.</p>
            </Link>
          </div>
        </Container>
      </section>
      <CallToAction />
    </>
  );
}
