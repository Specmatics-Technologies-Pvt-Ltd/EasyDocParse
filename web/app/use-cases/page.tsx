import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion";
import { CallToAction, Container, PageHero } from "@/components/ui";
import { useCases } from "@/lib/content";

export const metadata: Metadata = { title: "Use cases for document extraction", description: "What teams build with document extraction: payables, expenses, lending, onboarding, recruitment, logistics and contracts." };

export default function UseCasesPage() {
  return (
    <>
      <PageHero eyebrow="Use cases" title="What teams build with EasyDocParse" intro="Wherever people retype what is already printed on a document, one request can do it instead." />
      <Container className="py-20">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {useCases.map((useCase, index) => (
            <Reveal key={useCase.slug} delay={(index % 3) * 80}>
              <Link href={`/use-cases/${useCase.slug}`} className="lift flex h-full flex-col rounded-lg border border-line bg-white p-7">
                <h2 className="text-xl font-semibold">{useCase.title}</h2>
                <p className="mt-3 flex-1 leading-relaxed">{useCase.short}</p>
                <p className="mt-5 flex flex-wrap gap-2">
                  {useCase.presets.map((preset) => (
                    <span key={preset} className="rounded-full bg-mist px-3 py-1 font-mono text-xs text-ink">{preset}</span>
                  ))}
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
      <CallToAction title="Building something else?" text="If it starts with a document, it probably fits. Describe your own fields and try it." />
    </>
  );
}
