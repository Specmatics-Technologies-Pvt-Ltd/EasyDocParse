import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion";
import { CallToAction, Container, PageHero } from "@/components/ui";
import { presetDetails, presets } from "@/lib/content";

export const metadata: Metadata = {
  title: "Document types: invoices, receipts, bank statements and more",
  description: "The eight document types EasyDocParse reads out of the box, with every field they return.",
};

export default function PresetsPage() {
  return (
    <>
      <PageHero
        eyebrow="Document types"
        title="Eight document types, ready to use"
        intro="Pass the preset name as the schema. Each one is a tested set of fields plus what we know about reading that kind of document."
      />
      <Container className="py-20">
        <div className="grid gap-6 md:grid-cols-2">
          {presets.map((preset, index) => (
            <Reveal key={preset.name} delay={(index % 2) * 80}>
              <Link href={`/presets/${preset.name}`} className="lift flex h-full flex-col rounded-lg border border-line bg-white p-7">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-xl font-semibold">{preset.title}</h2>
                  <span className="font-mono text-xs text-accent">{preset.name}@{preset.version}</span>
                </div>
                <p className="mt-3 flex-1 leading-relaxed">{presetDetails[preset.name]!.intro}</p>
                <p className="mt-5 flex flex-wrap gap-2">
                  {preset.fields.slice(0, 6).map((field) => (
                    <span key={field.name} className="rounded-full bg-mist px-3 py-1 font-mono text-xs text-ink">{field.name}</span>
                  ))}
                  {preset.fields.length > 6 ? <span className="px-1 py-1 text-xs">and {preset.fields.length - 6} more</span> : null}
                </p>
                <p className="mt-5 flex items-center justify-between text-sm">
                  <span className="font-semibold text-accent">See all fields</span>
                  {preset.hasChecks ? <span className="font-medium text-signal">Consistency checks</span> : null}
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
      <CallToAction title="Need a different document?" text="Describe your own fields in one line of JSON, or tell us which document type you would like next." />
    </>
  );
}
