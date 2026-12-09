import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "@/components/SignInForm";
import { Container } from "@/components/ui";
import { signInMethods } from "@/lib/signin";

export const metadata: Metadata = { title: "Sign in", description: "Sign in to EasyDocParse to create API keys and see your usage.", robots: { index: false, follow: true } };

const reasons: Record<string, string> = {
  state: "That sign-in attempt could not be verified. Please try again.",
  failed: "Sign-in did not complete. Please try again.",
  email_in_use: "An account with that email already exists. Sign in the same way you did the first time.",
  unreachable: "Accounts are unavailable right now. Please try again in a moment.",
};

export default async function SignIn({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const { reason } = await searchParams;
  const methods = await signInMethods();
  const names = [methods.includes("google") && "Google", methods.includes("github") && "GitHub", methods.includes("code") && "a code sent to your email"].filter(Boolean);
  return (
    <section className="hero-grid">
      <Container className="flex justify-center py-24">
        <div className="w-full max-w-md rounded-2xl bg-white p-9 shadow-xl">
          <h1 className="text-2xl font-semibold">Sign in to EasyDocParse</h1>
          <p className="mt-3 leading-relaxed">
            {methods.length
              ? `Use ${names.join(names.length > 2 ? ", " : " or ").replace(/, ([^,]*)$/, " or $1")}. A new account is created the first time you sign in.`
              : "Use GitHub, Google or a code sent to your email. A new account is created the first time you sign in."}
          </p>
          {reason && reasons[reason] && (
            <p role="alert" className="mt-5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
              {reasons[reason]}
            </p>
          )}
          {methods.length ? (
            <SignInForm methods={methods} />
          ) : (
            <a href="/auth/login" className="mt-7 block rounded-md bg-accent px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-accent-dark">
              Continue to sign in
            </a>
          )}
          <ul className="mt-7 space-y-2.5 text-sm">
            {["Create an API key in under a minute", "100 pages a month free, no card needed", "See your usage against your plan"].map((point) => (
              <li key={point} className="flex gap-2">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                {point}
              </li>
            ))}
          </ul>
          <p className="mt-7 border-t border-line pt-5 text-xs leading-relaxed">
            By signing in you agree to the <Link href="/terms" className="text-accent hover:text-accent-dark">terms of service</Link> and the{" "}
            <Link href="/privacy" className="text-accent hover:text-accent-dark">privacy policy</Link>.
          </p>
        </div>
      </Container>
    </section>
  );
}
