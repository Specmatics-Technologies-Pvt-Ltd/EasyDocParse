import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/motion";
import { CallToAction, Container, PageHero, SectionHeading } from "@/components/ui";
import { checkedOn, competitors } from "@/lib/compare";
import { breadcrumbs } from "@/lib/seo";

export const generateStaticParams = () => competitors.map((competitor) => ({ slug: competitor.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const competitor = competitors.find((item) => item.slug === slug);
  return competitor ? { title: `${competitor.title}: an honest comparison`, description: competitor.description } : {};
}

function Reasons({ title, items, ours = false }: { title: string; items: string[]; ours?: boolean }) {
  return (
    <div className={`h-full rounded-xl border p-7 ${ours ? "border-accent/40 bg-accent/5" : "border-line bg-white"}`}>
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      <ul className="mt-4 space-y-3 text-sm leading-relaxed">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5">
            <span aria-hidden="true" className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${ours ? "bg-accent" : "bg-slate-400"}`} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function CompetitorPage({ params }: Props) {
  const { slug } = await params;
  const competitor = competitors.find((item) => item.slug === slug);
  if (!competitor) notFound();
  const others = competitors.filter((item) => item.slug !== slug);

  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Compare", path: "/compare" }, { name: competitor.name, path: `/compare/${competitor.slug}` }])} />
      <PageHero eyebrow="Compare" title={competitor.title} intro={competitor.about} />

      <Container className="py-16">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-semibold">The short version</h2>
          <p className="mt-4 text-lg leading-relaxed">{competitor.summary}</p>
          <p className="mt-4 text-sm">Checked on {checkedOn}, from {competitor.name}&apos;s own public pages, linked at the foot of this page.</p>
        </div>
      </Container>

      <section className="border-y border-line bg-mist py-16">
        <Container>
          <SectionHeading eyebrow="Side by side" title={`EasyDocParse and ${competitor.name}, topic by topic`} />
          <Reveal>
            {/* Wide screens: a table. Narrow screens: one card per topic, so nothing scrolls sideways. */}
            <div className="mt-10 hidden overflow-hidden rounded-xl border border-line bg-white md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-white text-ink">
                    <th scope="col" className="w-[20%] px-6 py-4 font-semibold"><span className="sr-only">Topic</span></th>
                    <th scope="col" className="w-[40%] border-l border-line bg-accent/10 px-6 py-4 font-semibold">EasyDocParse</th>
                    <th scope="col" className="w-[40%] border-l border-line px-6 py-4 font-semibold">{competitor.name}</th>
                  </tr>
                </thead>
                <tbody>
                  {competitor.rows.map((row) => (
                    <tr key={row.topic} className="border-t border-line align-top">
                      <th scope="row" className="px-6 py-5 font-semibold text-ink">{row.topic}</th>
                      <td className="border-l border-line bg-accent/5 px-6 py-5 leading-relaxed text-ink">{row.us}</td>
                      <td className="border-l border-line px-6 py-5 leading-relaxed">{row.them}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-8 space-y-4 md:hidden">
              {competitor.rows.map((row) => (
                <div key={row.topic} className="rounded-xl border border-line bg-white p-5 text-sm">
                  <h3 className="font-semibold text-ink">{row.topic}</h3>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-accent">EasyDocParse</p>
                  <p className="mt-1 leading-relaxed text-ink">{row.us}</p>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wide">{competitor.name}</p>
                  <p className="mt-1 leading-relaxed">{row.them}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      <Container className="py-16">
        <SectionHeading eyebrow="Which one" title="Choosing between them" intro="Neither is right for everyone. These are the cases where each is the better pick." />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <Reveal><Reasons title={`Choose ${competitor.name} if`} items={competitor.chooseThem} /></Reveal>
          <Reveal delay={80}><Reasons title="Choose EasyDocParse if" items={competitor.chooseUs} ours /></Reveal>
        </div>
      </Container>

      <section className="border-t border-line bg-mist py-14">
        <Container>
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <h2 className="text-xl font-semibold">Sources</h2>
              <p className="mt-3 text-sm leading-relaxed">
                Read on {checkedOn}. We have not run our accuracy test against {competitor.name}, so this page makes no claim about whose results are more accurate. If something is out of date,{" "}
                <Link href="/contact" className="text-accent hover:text-accent-dark">tell us</Link> and we will correct it.
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                {competitor.sources.map((source) => (
                  <li key={source.href}>
                    <a href={source.href} rel="nofollow noopener" target="_blank" className="text-accent underline-offset-4 hover:underline">{source.label}</a>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-xs">{competitor.name} is a trademark of its owner. EasyDocParse is not affiliated with it.</p>
            </div>
            <div>
              <h2 className="text-xl font-semibold">Other comparisons</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {others.map((other) => (
                  <li key={other.slug}><Link href={`/compare/${other.slug}`} className="text-accent hover:text-accent-dark">{other.title}</Link></li>
                ))}
                <li><Link href="/compare" className="text-accent hover:text-accent-dark">All four side by side</Link></li>
                <li><Link href="/accuracy" className="text-accent hover:text-accent-dark">Our measured accuracy</Link></li>
                <li><Link href="/pricing" className="text-accent hover:text-accent-dark">Our pricing</Link></li>
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <CallToAction />
    </>
  );
}
