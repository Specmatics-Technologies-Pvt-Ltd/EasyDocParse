import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { Playground } from "@/components/Playground";
import { Container, PageHero } from "@/components/ui";
import { SESSION_COOKIE } from "@/lib/platform";

export const metadata: Metadata = { title: "Playground", robots: { index: false, follow: true } };
// Depends on who is signed in.
export const dynamic = "force-dynamic";

export default async function PlaygroundPage() {
  const signedIn = Boolean((await cookies()).get(SESSION_COOKIE)?.value);
  return (
    <>
      <PageHero
        eyebrow="Playground"
        title="Try a document"
        intro="Upload a document, pick a preset or write your own fields, and see exactly what the API returns. Long documents are read in the background, page by page."
      />
      <Container className="py-16">
        {signedIn ? (
          <p className="mb-8 rounded-lg border border-line bg-mist px-4 py-3 text-sm">
            Pages you read here count against your plan, the same as pages sent with an API key.{" "}
            <Link href="/dashboard" className="font-semibold text-accent hover:text-accent-dark">See your usage</Link>
          </p>
        ) : (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-mist px-5 py-4">
            <p className="text-sm">
              <span className="font-semibold text-ink">Sign in to run the playground.</span> It reads documents with your own free pages, so it needs an account. No card is needed.
            </p>
            <a href="/signin" className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-dark">Sign in</a>
          </div>
        )}
        <Playground signedIn={signedIn} />
      </Container>
    </>
  );
}
