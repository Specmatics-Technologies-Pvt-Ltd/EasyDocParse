import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/motion";
import { CallToAction, Container, PageHero, SectionHeading } from "@/components/ui";
import { checkedOn, competitors, overview } from "@/lib/compare";
import { breadcrumbs } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Compare document extraction APIs: Mindee, Nanonets, Amazon Textract",
  description: "How EasyDocParse compares with Mindee, Nanonets and Amazon Textract on price, custom fields, document types, limits and self-hosting, including where they are stronger.",
};

export default function ComparePage() {
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Compare", path: "/compare" }])} />
      <PageHero
        eyebrow="Compare"
        title="How EasyDocParse compares with the alternatives"
        intro="A side-by-side look at three well-known services, taken from their own public pages. We say where they are stronger, because you will find out anyway."
      />

      <Container className="py-20">
        <SectionHeading eyebrow="At a glance" title="Four services, seven questions" intro={`Checked on ${checkedOn}. Each service has its own page below with details and links to the sources.`} />
        <Reveal>
          <div className="mt-10 overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-mist text-ink">
                  <th scope="col" className="w-[19%] px-5 py-4 font-semibold"><span className="sr-only">Question</span></th>
                  <th scope="col" className="w-[21%] border-l border-line bg-accent/10 px-5 py-4 font-semibold">EasyDocParse</th>
                  {competitors.map((competitor) => (
                    <th key={competitor.slug} scope="col" className="w-[20%] border-l border-line px-5 py-4 font-semibold">
                      <Link href={`/compare/${competitor.slug}`} className="hover:text-accent">{competitor.name}</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {overview.map((row) => (
                  <tr key={row.topic} className="border-t border-line align-top">
                    <th scope="row" className="px-5 py-4 font-semibold text-ink">{row.topic}</th>
                    <td className="border-l border-line bg-accent/5 px-5 py-4 text-ink">{row.us}</td>
                    {competitors.map((competitor) => (
                      <td key={competitor.slug} className="border-l border-line px-5 py-4">{row.cells[competitor.slug]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </Container>

      <section className="border-y border-line bg-mist py-20">
        <Container>
          <SectionHeading eyebrow="In detail" title="One page for each" intro="What each service is, a full table, and an honest list of when to choose them and when to choose us." />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {competitors.map((competitor, index) => (
              <Reveal key={competitor.slug} delay={index * 80}>
                <Link href={`/compare/${competitor.slug}`} className="group flex h-full flex-col rounded-xl border border-line bg-white p-7 transition-shadow hover:shadow-lg">
                  <h3 className="text-xl font-semibold text-ink">{competitor.title}</h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed">{competitor.about}</p>
                  <span className="mt-6 text-sm font-semibold text-accent group-hover:text-accent-dark">Read the comparison</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-16">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-semibold">How we wrote these pages</h2>
          <ul className="mt-5 space-y-3 leading-relaxed">
            <li>Every statement about another service comes from that company&apos;s own website or documentation, read on {checkedOn}. The sources are linked on each page.</li>
            <li>Where their pages did not say, we wrote that we did not find it. We did not guess.</li>
            <li>We have not run our accuracy test against these services, so these pages make no claim about whose results are more accurate. Our own measurements are on the <Link href="/accuracy" className="text-accent hover:text-accent-dark">accuracy page</Link>.</li>
            <li>Products change. If something here is out of date, <Link href="/contact" className="text-accent hover:text-accent-dark">tell us</Link> and we will correct it.</li>
          </ul>
          <p className="mt-6 text-sm">Mindee, Nanonets and Amazon Textract are trademarks of their owners. EasyDocParse is not affiliated with them.</p>
        </div>
      </Container>

      <CallToAction />
    </>
  );
}
