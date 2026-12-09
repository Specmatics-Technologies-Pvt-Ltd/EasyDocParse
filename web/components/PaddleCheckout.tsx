"use client";

import { useEffect, useState } from "react";

type PaddleEvent = { name?: string };
type Paddle = {
  Environment: { set(name: "sandbox"): void };
  Initialize(options: { token: string; eventCallback?: (event: PaddleEvent) => void }): void;
  Checkout: { open(options: { transactionId: string; settings?: Record<string, unknown> }): void };
};

const SCRIPT = "https://cdn.paddle.com/paddle/v2/paddle.js";

/** Opens Paddle's payment window for the transaction named in the page address, then returns to the dashboard. */
export function PaddleCheckout({ token, sandbox, doneUrl }: { token: string; sandbox: boolean; doneUrl: string }) {
  const [problem, setProblem] = useState("");

  useEffect(() => {
    const address = new URL(window.location.href);
    const transactionId = address.searchParams.get("_ptxn");
    if (!transactionId) {
      // Nothing to pay for, for example after a reload: go back to where payments start.
      window.location.replace("/dashboard");
      return;
    }
    // Taken out of the address so Paddle.js does not also open it by itself, and a reload does not reopen a paid one.
    address.searchParams.delete("_ptxn");
    window.history.replaceState(null, "", address);

    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onerror = () => setProblem("The payment window could not be loaded. Check your connection, or switch off any blocker for this page, and start again from your dashboard.");
    script.onload = () => {
      const paddle = (window as unknown as { Paddle?: Paddle }).Paddle;
      if (!paddle) return setProblem("The payment window could not be loaded. Start again from your dashboard.");
      if (sandbox) paddle.Environment.set("sandbox");
      paddle.Initialize({
        token,
        eventCallback(event) {
          if (event.name === "checkout.completed") window.setTimeout(() => window.location.assign(doneUrl), 2500);
          // A full page load, so the dashboard reads the plan again.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          if (event.name === "checkout.closed") window.location.assign("/dashboard");
        },
      });
      paddle.Checkout.open({ transactionId, settings: { displayMode: "overlay", theme: "light", successUrl: doneUrl } });
    };
    document.head.appendChild(script);
    return () => script.remove();
  }, [token, sandbox, doneUrl]);

  return problem ? (
    <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">{problem}</p>
  ) : (
    <p className="text-sm">Opening the secure payment window. If nothing appears in a few seconds, reload this page from your dashboard.</p>
  );
}
