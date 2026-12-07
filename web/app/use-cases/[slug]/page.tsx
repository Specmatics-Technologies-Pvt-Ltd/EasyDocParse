import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DetailHero } from "@/components/blocks";
import { CodeBlock } from "@/components/Code";
import { Reveal } from "@/components/motion";
import { ButtonLink, CallToAction, Container, SectionHeading } from "@/components/ui";
import { presetDetails, presets, product, useCases } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => useCases.map((useCase) => ({ slug: useCase.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const useCase = useCases.find((item) => item.slug === slug);
  return useCase ? { title: useCase.title, description: useCase.short } : {};
}

export default async function UseCasePage({ params }: Props) {
  const { slug } = await params;
  const useCase = useCases.find((item) => item.slug === slug);
  if (!useCase) notFound();
  const used = useCase.presets.map((name) => presets.find((preset) => preset.name === name)!);
  const main = used[0]!;
  const others = useCases.filter((item) => item.slug !== slug).slice(0, 3);

  return (
    <>
      <DetailHero trail={[{ href: "/use-cases", label: "Use cases" }, { label: useCase.title }]} eyebrow="Use case" title={useCase.title} intro={useCase.short}>
        <ButtonLink href="/playground">Try a document</ButtonLink>
        <ButtonLink href="/docs" variant="onDark">Read the docs</ButtonLink>
      </DetailHero>

      <Container className="grid gap-12 py-20 lg:grid-cols-2">
        <Reveal>
          <SectionHeading eyebrow="The problem" title="Where the time goes today" intro={useCase.problem} />
          <h2 className="mt-12 text-xl font-semibold">What you get</h2>
          <ul className="mt-5 space-y-3">
            {useCase.outcomes.map((outcome) => (
              <li key={outcome} className="flex gap-3 leading-relaxed">
                <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
                {outcome}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={120}>
          <div className="rounded-lg border border-line bg-mist p-7">
            <h2 className="text-xl font-semibold">How it works with EasyDocParse</h2>
            <ol className="mt-6 space-y-5">
              {useCase.how.map((step, index) => (
                <li key={step} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-white">{index + 1}</span>
                  <p className="leading-relaxed">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </Container>

      <section className="border-y border-line bg-mist">
        <Container className="grid items-start gap-12 py-20 lg:grid-cols-2">
          <Reveal>
            <SectionHeading eyebrow="Document types" title="The presets this uses" />
            <div className="mt-8 grid gap-4">
              {used.map((preset) => (
                <Link key={preset.name} href={`/presets/${preset.name}`} className="lift rounded-lg border border-line bg-white p-6">
                  <p className="font-mono text-xs text-accent">{preset.name}</p>
                  <h3 className="mt-2 text-lg font-semibold">{preset.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed">{preset.summary}</p>
                </Link>
              ))}
            </div>
          </Reveal>
          <Reveal delay={120} className="min-w-0 space-y-4">
            <CodeBlock
              title="Request"
              code={`curl ${product.apiBase}/v1/extract \\\n  -H "Authorization: Bearer $EASYDOCPARSE_API_KEY" \\\n  -F file=@document.pdf \\\n  -F schema=${main.name}`}
            />
            <CodeBlock title="data" code={presetDetails[main.name]!.sample} />
          </Reveal>
        </Container>
      </section>

      <Container className="py-16">
        <h2 className="text-2xl font-semibold">Other use cases</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {others.map((item) => (
            <Link key={item.slug} href={`/use-cases/${item.slug}`} className="lift rounded-lg border border-line bg-white p-6">
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed">{item.short}</p>
            </Link>
          ))}
        </div>
      </Container>
      <CallToAction />
    </>
  );
}
