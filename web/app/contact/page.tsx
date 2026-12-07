import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui";
import { accessHref, product } from "@/lib/content";

export const metadata: Metadata = { title: "Contact", description: "Get an API key, ask a question or request a document type." };

const reasons = [
  { title: "Get an API key", text: "Sign in and create one yourself in under a minute. The free plan needs no card.", label: "Open the dashboard", href: accessHref },
  { title: "Ask a question", text: "About the API, a document that is not reading well, or a security review.", label: "Email support", href: `mailto:${product.email}?subject=${encodeURIComponent("EasyDocParse question")}` },
  { title: "Request a document type", text: "Need a preset we do not have yet? Send us an example of the document.", label: "Suggest a preset", href: `mailto:${product.email}?subject=${encodeURIComponent("EasyDocParse preset request")}` },
];

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title="Talk to the people who build it" intro="Email reaches the engineering team directly." />
      <Container className="py-20">
        <div className="grid gap-6 md:grid-cols-3">
          {reasons.map((reason) => (
            <div key={reason.title} className="flex flex-col rounded-lg border border-line p-7">
              <h2 className="text-xl font-semibold">{reason.title}</h2>
              <p className="mt-3 flex-1 leading-relaxed">{reason.text}</p>
              <a href={reason.href} className="mt-6 rounded-md bg-accent px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-accent-dark">{reason.label}</a>
            </div>
          ))}
        </div>
        <p className="mt-12">
          Or write to us at{" "}
          <a href={`mailto:${product.email}`} className="font-medium text-accent underline-offset-4 hover:underline">{product.email}</a>.
        </p>
      </Container>
    </>
  );
}
