import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/Code";
import { KeyManager, type KeyInfo } from "@/components/KeyManager";
import { PlanCard } from "@/components/PlanCard";
import { Container } from "@/components/ui";
import { plans, product } from "@/lib/content";
import { account, PRODUCT } from "@/lib/platform";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Subscription = {
  plan: string;
  status: string;
  current_period_end: string | null;
  cancel_at: string | null;
  billing: { provider: string; plans: string[] } | null;
  limits: { included: number; daily: number | null; overage: boolean } | null;
  usage: { month: number; day: number };
};

const count = (value: number) => new Intl.NumberFormat("en").format(value);

function Meter({ label, used, limit, note }: { label: string; used: number; limit: number; note: string }) {
  const share = Math.min(100, Math.round((used / limit) * 100));
  return (
    <div className="rounded-xl border border-line bg-white p-6">
      <p className="text-xs font-semibold uppercase tracking-wide">{label}</p>
      <p className="mt-3 text-3xl font-semibold tabular-nums text-ink">
        {count(used)} <span className="text-base font-normal text-body">of {count(limit)} pages</span>
      </p>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-mist" role="img" aria-label={`${share}% used`}>
        <div className={`h-full rounded-full transition-[width] duration-700 ${share >= 100 ? "bg-red-600" : share >= 80 ? "bg-amber-500" : "bg-accent"}`} style={{ width: `${share}%` }} />
      </div>
      <p className="mt-3 text-sm">{note}</p>
    </div>
  );
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ billing?: string }> }) {
  const { billing: billingNote } = await searchParams;
  const [{ account: me }, subscription, { keys }] = await Promise.all([
    account<{ account: { email: string; name: string | null } }>("/v1/me"),
    account<Subscription>(`/v1/products/${PRODUCT}/subscription`),
    account<{ keys: KeyInfo[] }>(`/v1/products/${PRODUCT}/keys`),
  ]);
  const apiUrl = (process.env.PUBLIC_API_URL ?? product.apiBase).replace(/\/$/, "");
  const limits = subscription.limits;
  // Paid plans the platform can sell right now, with the prices the pricing page shows.
  const buyable = subscription.billing?.plans ?? [];
  const offers = plans.filter((plan) => buyable.includes(plan.name.toLowerCase())).map(({ name, price, pages }) => ({ name, price, pages }));

  return (
    <>
      <section className="hero-grid">
        <Container className="flex flex-wrap items-end justify-between gap-6 py-14">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-300">Dashboard</p>
            <h1 className="mt-3 text-3xl font-semibold text-white md:text-4xl">{me.name ? `Hello, ${me.name.split(" ")[0]}` : "Your account"}</h1>
            <p className="mt-2 text-slate-300">{me.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/playground" className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-dark">Try a document</Link>
            <form action="/auth/logout" method="post">
              <button className="rounded-md border border-white/30 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10">Sign out</button>
            </form>
          </div>
        </Container>
      </section>

      <section className="bg-mist py-12">
        <Container>
          <div className="grid gap-5 md:grid-cols-3">
            <PlanCard
              plan={subscription.plan}
              status={subscription.status}
              renewsAt={subscription.current_period_end}
              endsAt={subscription.cancel_at}
              offers={offers}
              justPaid={billingNote === "done"}
            />
            {limits && (
              <Meter
                label="This month"
                used={subscription.usage.month}
                limit={limits.included}
                note={limits.overage ? "Requests keep working past the included amount." : "Resets on the first of the month (UTC)."}
              />
            )}
            {limits?.daily ? (
              <Meter label="Today" used={subscription.usage.day} limit={limits.daily} note="The daily limit resets at midnight UTC." />
            ) : (
              <div className="rounded-xl border border-line bg-white p-6">
                <p className="text-xs font-semibold uppercase tracking-wide">Today</p>
                <p className="mt-3 text-3xl font-semibold tabular-nums text-ink">{count(subscription.usage.day)} <span className="text-base font-normal text-body">{subscription.usage.day === 1 ? "page" : "pages"}</span></p>
                <p className="mt-3 text-sm">Your plan has no daily limit.</p>
              </div>
            )}
          </div>
        </Container>
      </section>

      <section className="py-14">
        <Container>
          <h2 className="text-2xl font-semibold">API keys</h2>
          <p className="mt-2 max-w-2xl">A key identifies your account on every request. Keep it on your server, never in a browser or a mobile app. Only the first few characters are stored in readable form. You can have up to 10 active keys.</p>
          <div className="mt-7">
            <KeyManager keys={keys} />
          </div>
        </Container>
      </section>

      <section className="border-t border-line bg-mist py-14">
        <Container>
          <h2 className="text-2xl font-semibold">Make your first request</h2>
          <p className="mt-2 max-w-2xl">Replace the key and the file, then run this in a terminal. You get the invoice back as JSON, with the page each value came from.</p>
          <div className="mt-6 max-w-3xl">
            <CodeBlock
              title="Terminal"
              code={`curl ${apiUrl}/v1/extract \\\n  -H "Authorization: Bearer edp_live_..." \\\n  -F file=@invoice.pdf \\\n  -F schema=invoice`}
            />
          </div>
          <p className="mt-5 text-sm">
            Next: <Link href="/docs" className="text-accent hover:text-accent-dark">the quickstart</Link>, the <Link href="/presets" className="text-accent hover:text-accent-dark">eight presets</Link>, or <Link href="/docs/schemas" className="text-accent hover:text-accent-dark">your own schema</Link>.
          </p>
        </Container>
      </section>
    </>
  );
}
