import type { Metadata } from "next";
import { Reveal } from "@/components/motion";
import { CallToAction, Container, PageHero, SectionHeading } from "@/components/ui";
import { product, securityPoints } from "@/lib/content";

export const metadata: Metadata = { title: "Security and data", description: "How EasyDocParse handles your documents, results and API keys: what is stored, for how long, where, and who can see it." };

export default function SecurityPage() {
  return (
    <>
      <PageHero eyebrow="Security and data" title="What happens to your documents and keys" intro="Documents are sensitive. This page states plainly what we store, what we do not, and for how long." />
      <Container className="py-20">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {securityPoints.map((point, index) => (
            <Reveal key={point.title} delay={(index % 3) * 80}>
              <div className="h-full rounded-lg border border-line p-7">
                <h2 className="text-lg font-semibold">{point.title}</h2>
                <p className="mt-3 leading-relaxed">{point.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
      <section className="border-y border-line bg-mist">
        <Container className="grid gap-12 py-20 lg:grid-cols-2">
          <SectionHeading eyebrow="What is stored" title="The data we keep, in one table" />
          <div className="overflow-x-auto rounded-lg border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-mist text-xs uppercase tracking-wide">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Data</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Stored</th>
                  <th scope="col" className="px-4 py-3 font-semibold">For how long</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Uploaded file", "Only while it is read", "Deleted once read; never kept after"],
                  ["Extracted data, sources, warnings", "Yes", "Available for 7 days"],
                  ["API key", "Hash only", "Until revoked"],
                  ["Page counts per request", "Yes", "For billing and quotas"],
                ].map((row) => (
                  <tr key={row[0]} className="border-t border-line">
                    {row.map((cell, index) => <td key={cell} className={`px-4 py-3 ${index === 0 ? "font-medium text-ink" : ""}`}>{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>
      <Container className="py-16">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-semibold">Questions about security</h2>
          <p className="mt-4 leading-relaxed">
            If you need more detail for a security review, or want to report a vulnerability, write to{" "}
            <a href={`mailto:${product.email}`} className="font-medium text-accent underline-offset-4 hover:underline">{product.email}</a>.
          </p>
        </div>
      </Container>
      <CallToAction />
    </>
  );
}
