import type { Metadata } from "next";
import Link from "next/link";
import { CountUp, Reveal } from "@/components/motion";
import { CallToAction, Container, PageHero, SectionHeading } from "@/components/ui";
import { accuracy } from "@/lib/content";

export const metadata: Metadata = {
  title: "Accuracy",
  description: "Measured accuracy of EasyDocParse on test documents with known answers, including the misses.",
};

const count = (value: number) => new Intl.NumberFormat("en").format(value);
const percent = (right: number, total: number) => {
  const value = (right / total) * 100;
  // Never round a miss up to a perfect score.
  return right === total ? "100%" : `${Math.min(value, 99.99).toFixed(2)}%`;
};

export default function AccuracyPage() {
  const text = accuracy.results.filter((row) => row.kind === "Text PDF");
  const scans = accuracy.results.filter((row) => row.kind === "Scan");
  const sum = (rows: typeof text, key: "right" | "total" | "pages") => rows.reduce((total, row) => total + row[key], 0);
  const tiles = [
    { value: sum(accuracy.results, "total"), label: "values checked against a known answer" },
    { value: sum(accuracy.results, "pages"), label: "pages read in the test set" },
    { value: 120, label: "pages in the longest test document" },
  ];

  return (
    <>
      <PageHero
        eyebrow="Accuracy"
        title="How accurate is it? Here are the measurements"
        intro="We test EasyDocParse on documents where every right answer is known, and publish what came back, including the misses."
      />

      <Container className="py-20">
        <div className="grid gap-5 md:grid-cols-3">
          {tiles.map((tile, index) => (
            <Reveal key={tile.label} delay={index * 80}>
              <div className="h-full rounded-lg border border-line p-7">
                <p className="text-4xl font-semibold tabular-nums text-ink"><CountUp value={tile.value} /></p>
                <p className="mt-2 text-sm">{tile.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-sm">Measured on {accuracy.measuredOn}. Each row below is a single run of one document.</p>

        {[
          { title: "Text PDFs", note: "PDFs made by software, with a text layer.", rows: text },
          { title: "Scans", note: "Every page is a picture. There is no text layer to read.", rows: scans },
        ].map((group) => (
          <div key={group.title} className="mt-12">
            <h2 className="text-2xl font-semibold">{group.title}</h2>
            <p className="mt-2">{group.note}</p>
            <div className="mt-5 overflow-x-auto rounded-lg border border-line">
              <table className="w-full text-left text-sm">
                <thead className="bg-mist text-xs uppercase tracking-wide">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Document</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Pages</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Values right</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Share</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {group.rows.map((row) => (
                    <tr key={`${row.document}-${row.pages}`} className="border-t border-line">
                      <td className="px-4 py-3 font-medium text-ink">{row.document}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{row.pages}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{count(row.right)} of {count(row.total)}</td>
                      <td className={`px-4 py-3 text-right font-semibold tabular-nums ${row.right === row.total ? "text-emerald-700" : "text-amber-700"}`}>
                        {percent(row.right, row.total)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">{row.seconds} s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </Container>

      <section className="border-y border-line bg-mist">
        <Container className="py-20">
          <SectionHeading eyebrow="Method" title="How the numbers are produced" />
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {accuracy.method.map((step, index) => (
              <Reveal key={step.title} delay={(index % 2) * 80}>
                <div className="h-full rounded-lg border border-line bg-white p-7">
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="mt-3 leading-relaxed">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <Container className="grid gap-12 py-20 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHeading
          eyebrow="What this does not show"
          title="Read these before you rely on the numbers"
          intro="A test set is not your documents. These are the limits we know about."
        />
        <ul className="space-y-4">
          {accuracy.limits.map((limit) => (
            <li key={limit} className="rounded-lg border border-line p-6 leading-relaxed">{limit}</li>
          ))}
          <li className="rounded-lg border border-accent/40 bg-accent/5 p-6 leading-relaxed">
            The quickest way to know how it does on your documents is to try one.{" "}
            <Link href="/playground" className="font-semibold text-accent hover:text-accent-dark">Open the playground</Link>. Every
            value comes back with the text it was read from, and{" "}
            <Link href="/product/checks" className="font-semibold text-accent hover:text-accent-dark">warnings</Link>{" "}
            flag totals that do not add up.
          </li>
        </ul>
      </Container>
      <CallToAction />
    </>
  );
}
