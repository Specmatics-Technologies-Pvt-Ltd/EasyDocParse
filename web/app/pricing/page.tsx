import type { Metadata } from "next";
import { Faq } from "@/components/blocks";
import { PlanFinder } from "@/components/demos";
import { Reveal } from "@/components/motion";
import { CallToAction, Container, PageHero, SectionHeading } from "@/components/ui";
import { JsonLd } from "@/components/JsonLd";
import { accessHref, plans, pricingFaqs } from "@/lib/content";
import { breadcrumbs, faqGraph } from "@/lib/seo";

export const metadata: Metadata = { title: "Pricing: document extraction API from $0", description: "Free for 100 pages a month with no card. Pro is $20 a month for 1,000 pages and Scale is $90 for 6,000. Failed extractions are never counted." };

const included = [
  ["All eight presets", true, true, true],
  ["Custom schemas and JSON Schema", true, true, true],
  ["Sources for every value", true, true, true],
  ["Consistency checks and warnings", true, true, true],
  ["Results stored for 7 days", true, true, true],
  ["Extra pages beyond the plan", false, true, true],
  ["Email support", false, true, true],
  ["Priority support", false, false, true],
] as const;

export default function PricingPage() {
  return (
    <>
      <JsonLd data={faqGraph(pricingFaqs)} />
      <JsonLd data={breadcrumbs([{ name: "Pricing", path: "/pricing" }])} />
      <PageHero eyebrow="Pricing" title="Pay for pages, start for free" intro="Every plan includes all presets, custom schemas, sources and warnings. No sales call, and failed extractions are never counted." />
      <Container className="py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan, index) => (
            <Reveal key={plan.name} delay={index * 80}>
              <div className={`flex h-full flex-col rounded-lg border bg-white p-8 ${plan.highlight ? "border-accent shadow-[0_8px_30px_rgba(15,98,254,0.12)]" : "border-line"}`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">{plan.name}</h2>
                  {plan.highlight ? <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">Recommended</span> : null}
                </div>
                <p className="mt-4 text-4xl font-semibold text-ink">{plan.price} <span className="text-sm font-normal text-body">{plan.period}</span></p>
                <p className="mt-2 text-sm font-medium text-ink">{plan.pages}</p>
                <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                  {plan.points.map((point) => (
                    <li key={point} className="flex gap-2">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      {point}
                    </li>
                  ))}
                </ul>
                <a href={accessHref} className={`mt-8 rounded-md px-5 py-3 text-center text-sm font-semibold transition-colors ${plan.highlight ? "bg-accent text-white hover:bg-accent-dark" : "border border-line text-ink hover:border-ink"}`}>
                  Get an API key
                </a>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>

      <section className="border-y border-line bg-mist">
        <Container className="grid items-center gap-12 py-20 lg:grid-cols-2">
          <SectionHeading eyebrow="Find your plan" title="Which plan fits your volume?" intro="Move the slider to the number of pages you expect to process each month." />
          <PlanFinder plans={[{ name: "Free", price: "$0", limit: 100 }, { name: "Pro", price: "$20", limit: 1000 }, { name: "Scale", price: "$90", limit: 6000 }]} />
        </Container>
      </section>

      <Container className="py-20">
        <SectionHeading eyebrow="Compare" title="What each plan includes" />
        <div className="mt-8 overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="bg-mist">
              <tr>
                <th scope="col" className="px-5 py-4 font-semibold text-ink">Feature</th>
                {plans.map((plan) => <th key={plan.name} scope="col" className="px-5 py-4 text-center font-semibold text-ink">{plan.name}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-line">
                <th scope="row" className="px-5 py-3.5 font-medium text-ink">Pages each month</th>
                {["100", "1,000", "6,000"].map((value) => <td key={value} className="px-5 py-3.5 text-center font-semibold text-ink">{value}</td>)}
              </tr>
              {included.map(([label, ...values]) => (
                <tr key={label} className="border-t border-line">
                  <th scope="row" className="px-5 py-3.5 font-medium text-ink">{label}</th>
                  {values.map((value, index) => (
                    <td key={index} className="px-5 py-3.5 text-center">
                      {value ? <span className="font-semibold text-signal">Yes</span> : <span className="text-body/60">No</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-20 max-w-3xl">
          <h2 className="text-2xl font-semibold">Pricing questions</h2>
          <div className="mt-6"><Faq items={pricingFaqs} /></div>
        </div>
      </Container>
      <CallToAction />
    </>
  );
}
