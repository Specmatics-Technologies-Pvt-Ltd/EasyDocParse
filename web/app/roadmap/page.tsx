import type { Metadata } from "next";
import { Reveal } from "@/components/motion";
import { CallToAction, Container, PageHero } from "@/components/ui";
import { product, roadmap } from "@/lib/content";

export const metadata: Metadata = { title: "Roadmap", description: "What the EasyDocParse document extraction API does today, what is being built and what is planned next." };

const tone = ["bg-signal", "bg-accent", "bg-body/50"];

export default function RoadmapPage() {
  return (
    <>
      <PageHero eyebrow="Roadmap" title="What is here and what is next" intro="An honest list. If something you need is under Planned, tell us and it moves up." />
      <Container className="py-20">
        <div className="grid gap-8 lg:grid-cols-3">
          {roadmap.map((column, index) => (
            <Reveal key={column.stage} delay={index * 100}>
              <h2 className="flex items-center gap-3 text-lg font-semibold">
                <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${tone[index]} ${index === 1 ? "pulse-node" : ""}`} />
                {column.stage}
              </h2>
              <ul className="mt-5 space-y-4">
                {column.items.map((item) => (
                  <li key={item.title} className="rounded-lg border border-line p-6">
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed">{item.text}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
        <p className="mt-12 max-w-2xl leading-relaxed">
          Want a document type or feature that is not listed? Write to{" "}
          <a href={`mailto:${product.email}?subject=${encodeURIComponent("EasyDocParse request")}`} className="font-medium text-accent underline-offset-4 hover:underline">{product.email}</a>.
        </p>
      </Container>
      <CallToAction />
    </>
  );
}
