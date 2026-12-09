import { IndiaFlag } from "@/components/IndiaFlag";
import Link from "next/link";
import { Faq, Marquee, Pipeline } from "@/components/blocks";
import { CodeBlock, CodeTabs } from "@/components/Code";
import { ChecksDemo, HeroDemo, SourceExplorer, UseCaseTabs } from "@/components/demos";
import { JsonLd } from "@/components/JsonLd";
import { CountUp, Reveal } from "@/components/motion";
import { ButtonLink, CallToAction, Container, Eyebrow, SectionHeading } from "@/components/ui";
import { faqGraph, siteGraph } from "@/lib/seo";
import { codeSamples, comparison, customSchemaSample, homeFaqs, plans, presetDetails, presets, sampleResponse, stats, steps, useCases } from "@/lib/content";

const heroDocs = ["invoice", "payslip", "bill_of_lading"].map((key) => ({
  key,
  label: presets.find((preset) => preset.name === key)!.title,
  doc: presetDetails[key]!.doc,
  json: presetDetails[key]!.sample.split("\n").slice(0, 12),
}));

const marqueeFields = presets.flatMap((preset) => preset.fields.slice(0, 5).map((field) => `${preset.name}.${field.name}`));

export default function HomePage() {
  return (
    <>
      <JsonLd data={siteGraph} />
      <JsonLd data={faqGraph(homeFaqs)} />
      <section className="hero-grid">
        <Container className="grid items-center gap-12 py-20 lg:grid-cols-[1fr_1.1fr] lg:py-24">
          <div>
            <Eyebrow dark>Document extraction API</Eyebrow>
            <h1 className="mt-4 text-4xl font-semibold leading-tight text-white md:text-5xl">
              Turn any document into <span className="text-sky-300">clean JSON</span> with one API call
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
              Send a PDF or image and say what you want. Get typed fields back, with the source of every value and a
              warning when the numbers do not add up.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/docs">Read the quickstart</ButtonLink>
              <ButtonLink href="/playground" variant="onDark">Try a document</ButtonLink>
            </div>
            <p className="mt-6 text-sm text-slate-400">Free for 100 pages a month. No card needed. Open source.</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
              <IndiaFlag /> Built in India by Specmatics Technologies
            </p>
          </div>
          <HeroDemo docs={heroDocs} />
        </Container>
      </section>

      <Marquee items={marqueeFields} />

      <Container className="py-16">
        <dl className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {stats.map((stat) => (
            <Reveal key={stat.label}>
              <dt className="text-4xl font-semibold text-ink"><CountUp value={stat.value} /></dt>
              <dd className="mt-2 text-sm">{stat.label}</dd>
            </Reveal>
          ))}
        </dl>
      </Container>

      <section className="border-y border-line bg-mist">
        <Container className="py-20">
          <div className="grid items-start gap-12 lg:grid-cols-2">
            <Reveal>
              <SectionHeading
                eyebrow="Quickstart"
                title="One request. That is the integration."
                intro="Nothing to install and nothing to train. Post a file with a schema and read the JSON."
              />
              <ol className="mt-8 space-y-6">
                {steps.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-white">{index + 1}</span>
                    <div>
                      <h3 className="font-semibold">{step.title}</h3>
                      <p className="mt-1 leading-relaxed">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-8">
                <ButtonLink href="/docs" variant="secondary">Open the docs</ButtonLink>
              </div>
            </Reveal>
            <Reveal delay={120} className="min-w-0 space-y-4">
              <CodeTabs
                samples={[
                  { label: "curl", code: codeSamples.curl },
                  { label: "Node.js", code: codeSamples.node },
                  { label: "Python", code: codeSamples.python },
                ]}
              />
              <CodeBlock title="Response" code={sampleResponse} />
            </Reveal>
          </div>
        </Container>
      </section>

      <Container className="py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Document types"
            title="Common documents, ready on day one"
            intro="Each preset is a tested schema plus what we know about reading that kind of document."
          />
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {presets.map((preset, index) => (
            <Reveal key={preset.name} delay={(index % 4) * 60}>
              <Link href={`/presets/${preset.name}`} className="lift flex h-full flex-col rounded-lg border border-line bg-white p-6">
                <p className="font-mono text-xs text-accent">{preset.name}</p>
                <h3 className="mt-3 text-lg font-semibold">{preset.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed">{preset.summary}</p>
                {preset.hasChecks ? <p className="mt-4 text-xs font-medium text-signal">Includes consistency checks</p> : null}
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>

      <section className="hero-grid">
        <Container className="py-20">
          <Reveal>
            <Eyebrow dark>How it works</Eyebrow>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight text-white md:text-4xl">From upload to verified JSON in one call</h2>
          </Reveal>
          <Reveal delay={120} className="mt-10">
            <Pipeline />
          </Reveal>
        </Container>
      </section>

      <Container className="py-20">
        <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <SectionHeading
              eyebrow="Sources"
              title="See where every value came from"
              intro="Each field arrives with its page and the text it was read from. Point at a field to see it in the document."
            />
            <div className="mt-8">
              <ButtonLink href="/product/sources" variant="secondary">More about sources</ButtonLink>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <SourceExplorer />
          </Reveal>
        </div>
      </Container>

      <section className="border-y border-line bg-mist">
        <Container className="grid items-center gap-12 py-20 lg:grid-cols-[1.2fr_0.8fr]">
          <Reveal className="order-2 lg:order-1">
            <ChecksDemo />
          </Reveal>
          <Reveal delay={120} className="order-1 lg:order-2">
            <SectionHeading
              eyebrow="Consistency checks"
              title="Know when the numbers do not add up"
              intro="Presets run the sums a careful reviewer would. Change the total and watch the warning appear."
            />
            <div className="mt-8">
              <ButtonLink href="/product/checks" variant="secondary">More about checks</ButtonLink>
            </div>
          </Reveal>
        </Container>
      </section>

      <Container className="py-20">
        <Reveal>
          <SectionHeading eyebrow="Use cases" title="What teams build with it" intro="The same request powers very different products." />
        </Reveal>
        <Reveal delay={100} className="mt-10">
          <UseCaseTabs items={useCases} />
        </Reveal>
      </Container>

      <section className="border-y border-line bg-mist">
        <Container className="grid items-center gap-12 py-20 lg:grid-cols-2">
          <Reveal>
            <SectionHeading
              eyebrow="Custom schemas"
              title="Not one of the eight? Describe it."
              intro="Write the fields you want as a small piece of JSON: a name and a type. Lists and nested groups work the same way."
            />
            <div className="mt-8">
              <ButtonLink href="/product/custom-schemas" variant="secondary">Build a schema</ButtonLink>
            </div>
          </Reveal>
          <Reveal delay={120} className="min-w-0">
            <CodeBlock title="Custom fields" code={customSchemaSample} />
          </Reveal>
        </Container>
      </section>

      <Container className="py-20">
        <Reveal>
          <SectionHeading eyebrow="Compare" title="Three ways to get data out of documents" />
        </Reveal>
        <Reveal delay={100} className="mt-10 overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="bg-mist">
              <tr>
                <th scope="col" className="px-5 py-4 font-semibold text-ink"><span className="sr-only">Question</span></th>
                {comparison.columns.map((column, index) => (
                  <th key={column} scope="col" className={`px-5 py-4 font-semibold ${index === 2 ? "bg-ink text-white" : "text-ink"}`}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.rows.map((row) => (
                <tr key={row.label} className="border-t border-line align-top">
                  <th scope="row" className="px-5 py-4 font-semibold text-ink">{row.label}</th>
                  {row.values.map((value, index) => (
                    <td key={value} className={`px-5 py-4 ${index === 2 ? "bg-accent/5 font-medium text-ink" : ""}`}>{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </Container>

      <section className="border-y border-line bg-mist">
        <Container className="py-20">
          <Reveal>
            <SectionHeading eyebrow="Pricing" title="Pay for pages, start for free" intro="Simple monthly plans. Failed extractions are never counted." />
          </Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {plans.map((plan, index) => (
              <Reveal key={plan.name} delay={index * 80}>
                <div className={`h-full rounded-lg border bg-white p-7 ${plan.highlight ? "border-accent" : "border-line"}`}>
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  <p className="mt-3 text-3xl font-semibold text-ink">{plan.price} <span className="text-sm font-normal text-body">{plan.period}</span></p>
                  <p className="mt-2 text-sm font-medium text-ink">{plan.pages}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-8">
            <ButtonLink href="/pricing" variant="secondary">See full pricing</ButtonLink>
          </div>
        </Container>
      </section>

      <Container className="py-20">
        <Reveal>
          <SectionHeading eyebrow="Questions" title="Frequently asked" />
        </Reveal>
        <Reveal delay={100} className="mt-8">
          <Faq items={homeFaqs} />
        </Reveal>
      </Container>

      <CallToAction />
    </>
  );
}
