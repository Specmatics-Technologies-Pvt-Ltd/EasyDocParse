import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { Container, PageHero } from "@/components/ui";
import { accessHref, product } from "@/lib/content";

export const metadata: Metadata = { title: "Contact", description: "Ask a question, report a document that reads badly or request a new document type. Messages go to the engineering team." };

const notes = [
  { title: "Need an API key?", text: "You do not have to ask. Sign in and create one yourself in under a minute; the free plan needs no card.", label: "Open the dashboard", href: accessHref },
  { title: "A document is not reading well?", text: "Tell us the preset or schema you used and what came back wrong. Do not paste confidential documents into the form." },
  { title: "Need a preset we do not have?", text: "Describe the document type and the fields you need from it." },
];

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title="Talk to the people who build it" intro="Your message reaches the engineering team directly." />
      <Container className="py-20">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
          <ContactForm email={product.email} />
          <div className="space-y-6">
            {notes.map((note) => (
              <div key={note.title} className="rounded-lg border border-line bg-mist p-6">
                <h2 className="text-base font-semibold text-ink">{note.title}</h2>
                <p className="mt-2 text-sm leading-relaxed">{note.text}</p>
                {note.href ? (
                  <a href={note.href} className="mt-3 inline-block text-sm font-semibold text-accent hover:text-accent-dark">{note.label}</a>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </Container>
    </>
  );
}
