import type { Metadata } from "next";
import Link from "next/link";
import { PaddleCheckout } from "@/components/PaddleCheckout";
import { Container } from "@/components/ui";
import { siteUrl } from "@/lib/platform";

export const metadata: Metadata = { title: "Payment", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** The page Paddle sends a started payment to. Needs PADDLE_CLIENT_TOKEN; PADDLE_SANDBOX=true uses the test account. */
export default function Checkout() {
  const token = process.env.PADDLE_CLIENT_TOKEN;
  return (
    <section className="hero-grid">
      <Container className="flex justify-center py-24">
        <div className="w-full max-w-md rounded-2xl bg-white p-9 shadow-xl">
          <h1 className="text-2xl font-semibold">Payment</h1>
          <p className="mt-3 leading-relaxed">
            Payments are handled by Paddle, our reseller. Your card details go to Paddle and never reach our servers.
          </p>
          <div className="mt-6">
            {token ? (
              <PaddleCheckout token={token} sandbox={process.env.PADDLE_SANDBOX === "true"} doneUrl={`${siteUrl}/dashboard?billing=done`} />
            ) : (
              <p role="alert" className="rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-900">Paid plans are not open for purchase yet.</p>
            )}
          </div>
          <p className="mt-7 border-t border-line pt-5 text-sm">
            <Link href="/dashboard" className="text-accent hover:text-accent-dark">Back to your dashboard</Link>
          </p>
        </div>
      </Container>
    </section>
  );
}
