"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { cancelPlan, choosePlan, type PlanState } from "@/app/dashboard/actions";

export type PlanOffer = { name: string; price: string; pages: string };

const button = "rounded-md px-3.5 py-2 text-sm font-semibold transition-colors disabled:opacity-60";
const day = (value: string) => new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(value));

/** The plan the customer is on, with the paid plans they can move to and a way to cancel. */
export function PlanCard({
  plan,
  status,
  renewsAt,
  endsAt,
  offers,
  justPaid,
}: {
  plan: string;
  status: string;
  renewsAt: string | null;
  endsAt: string | null;
  /** Paid plans that can be bought right now. Empty when payments are switched off. */
  offers: PlanOffer[];
  justPaid: boolean;
}) {
  const [chosen, choose, choosing] = useActionState<PlanState, FormData>(choosePlan, {});
  const [cancelled, cancel, cancelling] = useActionState<PlanState, FormData>(cancelPlan, {});
  const [confirming, setConfirming] = useState(false);
  const paid = plan !== "free";
  const others = offers.filter((offer) => offer.name.toLowerCase() !== plan);
  const error = chosen.error ?? cancelled.error;

  return (
    <div className="rounded-xl border border-line bg-white p-6">
      <p className="text-xs font-semibold uppercase tracking-wide">Plan</p>
      <p className="mt-3 text-3xl font-semibold capitalize text-ink">{plan}</p>
      <p className="mt-3 text-sm">
        {!paid && (offers.length ? "Free, with no card on file." : "Free, with no card on file. Paid plans are not open for purchase yet.")}
        {paid && endsAt && `Cancelled. It keeps working until ${day(endsAt)}, then your account returns to the free plan.`}
        {paid && !endsAt && status === "past_due" && "Your last payment did not go through. It will be tried again; please check your card."}
        {paid && !endsAt && status !== "past_due" && (renewsAt ? `Renews on ${day(renewsAt)}.` : "Thank you for supporting EasyDocParse.")}{" "}
        <Link href="/pricing" className="text-accent hover:text-accent-dark">See plans</Link>
      </p>

      {justPaid && !paid && (
        <p role="status" className="mt-4 rounded-md bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900">
          Thank you. Your plan updates here within a minute of the payment; reload the page if it still says Free.
        </p>
      )}

      {others.length > 0 && !endsAt && (
        <form action={choose} className="mt-5 space-y-2.5">
          {others.map((offer) => (
            <button key={offer.name} name="plan" value={offer.name.toLowerCase()} disabled={choosing} className={`${button} flex w-full items-center justify-between bg-accent text-white hover:bg-accent-dark`}>
              <span>{paid ? "Switch to" : "Upgrade to"} {offer.name}</span>
              <span className="font-normal">{offer.price} a month</span>
            </button>
          ))}
          <p className="text-xs leading-relaxed">
            {paid
              ? "A switch takes effect now. The difference for the rest of this period is charged or credited."
              : "Payment is taken by Paddle, our reseller, who also sends your receipts."}
          </p>
        </form>
      )}

      {paid && !endsAt && (
        <form action={cancel} className="mt-4">
          {confirming ? (
            <p className="flex flex-wrap items-center gap-3 text-sm">
              Cancel the {plan} plan?
              <button disabled={cancelling} className={`${button} border border-red-300 text-red-700 hover:bg-red-50`}>{cancelling ? "Cancelling" : "Yes, cancel"}</button>
              <button type="button" className="text-sm font-medium text-accent hover:underline" onClick={() => setConfirming(false)}>Keep it</button>
            </p>
          ) : (
            <button type="button" className="text-sm font-medium text-accent hover:underline" onClick={() => setConfirming(true)}>Cancel plan</button>
          )}
        </form>
      )}

      {error && <p role="alert" className="mt-4 rounded-md bg-red-50 px-3.5 py-3 text-sm text-red-800">{error}</p>}
      {cancelled.note && !error && <p role="status" className="mt-4 rounded-md bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900">{cancelled.note}</p>}
    </div>
  );
}
