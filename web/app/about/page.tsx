import type { Metadata } from "next";
import { IndiaFlag } from "@/components/IndiaFlag";
import { Reveal } from "@/components/motion";
import { ButtonLink, CallToAction, Container, PageHero, SectionHeading } from "@/components/ui";
import { product } from "@/lib/content";

export const metadata: Metadata = { title: "About", description: "EasyDocParse is an open-source document extraction API built by Specmatics Technologies. What we believe and how we work." };

const principles = [
  { title: "Easy first", text: "If it takes more than a few minutes to get a first result, we have more work to do. One endpoint, one request, clear errors." },
  { title: "Honest output", text: "A missing value is null. A doubtful figure gets a warning. We would rather tell you than guess." },
  { title: "Evidence included", text: "Every value points back to the text it came from, because your users will ask." },
  { title: "No surprises", text: "Versioned presets, stable error codes and pricing by the page, published on the site." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About" title="Built by engineers who have done this the hard way" intro="EasyDocParse comes from years of building document workflows for banks, insurers and retailers, and wanting a simpler tool for the job." />
      <Container className="grid gap-12 py-20 lg:grid-cols-2">
        <Reveal>
          <SectionHeading eyebrow="Who we are" title={`A product of ${product.parent.name}`} />
          <div className="mt-6 space-y-4 leading-relaxed">
            <p>
              {product.parent.name} is a software and AI engineering company based in Gurgaon, India <IndiaFlag />. We design and build
              AI systems, SaaS platforms and cloud architecture for enterprises and growing businesses.
            </p>
            <p>
              Document extraction kept coming up in that work: invoices, statements, payslips, shipping documents. Each
              time meant templates, brittle rules or a custom pipeline. EasyDocParse is the tool we wanted to reach for
              instead, offered as a simple API for any developer.
            </p>
          </div>
          <div className="mt-8"><ButtonLink href={product.parent.url} variant="secondary">Visit specmatics.ai</ButtonLink></div>
        </Reveal>
        <Reveal delay={120}>
          <div className="grid gap-5 sm:grid-cols-2">
            {principles.map((principle) => (
              <div key={principle.title} className="rounded-lg border border-line p-6">
                <h2 className="font-semibold">{principle.title}</h2>
                <p className="mt-2 text-sm leading-relaxed">{principle.text}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </Container>
      <CallToAction />
    </>
  );
}
