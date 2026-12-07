import { Container, PageHero } from "@/components/ui";
import { legalUpdated, type LegalSection } from "@/lib/legal";

/** Terms and privacy share one layout: a contents list beside numbered sections. */
export function LegalPage({ title, intro, sections }: { title: string; intro: string; sections: LegalSection[] }) {
  return (
    <>
      <PageHero eyebrow="Legal" title={title} intro={intro} />
      <Container className="grid gap-12 py-16 lg:grid-cols-[16rem_1fr]">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-24">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink">On this page</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="hover:text-accent">{section.title}</a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
        <article className="max-w-3xl">
          <p className="rounded-lg border border-line bg-mist px-4 py-3 text-sm">Last updated: {legalUpdated}</p>
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24 border-b border-line py-9 last:border-0">
              <h2 className="text-xl font-semibold">{section.title}</h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-4 leading-relaxed">{paragraph}</p>
              ))}
              {section.points ? (
                <ul className="mt-4 list-disc space-y-2.5 pl-5 leading-relaxed marker:text-accent">
                  {section.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              ) : null}
              {section.after?.map((paragraph) => (
                <p key={paragraph} className="mt-4 leading-relaxed">{paragraph}</p>
              ))}
            </section>
          ))}
        </article>
      </Container>
    </>
  );
}
