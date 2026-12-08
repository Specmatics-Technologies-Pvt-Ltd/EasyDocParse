"use client";

import { useState, type FormEvent } from "react";
import { GitHubMark } from "@/components/Logo";
import type { SignInMethod } from "@/lib/signin";

type Step = "email" | "code" | "password";

const inputClass =
  "mt-1.5 w-full rounded-md border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";
const primary =
  "mt-4 w-full rounded-md bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-dark disabled:opacity-60";
const outline =
  "flex w-full items-center justify-center gap-2.5 rounded-md border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-slate-50";
const link = "font-medium text-accent underline-offset-4 hover:underline";

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.33-1.58-5.04-3.71H.96v2.33A9 9 0 0 0 9 18Z" />
      <path fill="#FBBC05" d="M3.96 10.71A5.41 5.41 0 0 1 3.68 9c0-.6.1-1.17.28-1.71V4.96H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.04l3-2.33Z" />
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58Z" />
    </svg>
  );
}

/** The sign-in form on this site's own page: Google, GitHub, a code sent by email, or a password. */
export function SignInForm({ methods }: { methods: SignInMethod[] }) {
  const has = (method: SignInMethod) => methods.includes(method);
  const [step, setStep] = useState<Step>(has("code") ? "email" : "password");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  async function send(path: string, fields: Record<string, string>): Promise<{ ok: boolean; code?: string }> {
    setBusy(true);
    setError("");
    setNote("");
    try {
      const response = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(fields) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(body.message ?? "Something went wrong. Please try again.");
        return { ok: false, code: body.code };
      }
      return { ok: true };
    } catch {
      setError("We could not reach the server. Check your connection and try again.");
      return { ok: false };
    } finally {
      setBusy(false);
    }
  }

  // A full page load, so the header and every page see the new session.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  const enter = () => window.location.assign("/dashboard");

  const value = (event: FormEvent<HTMLFormElement>, name: string) => String(new FormData(event.currentTarget).get(name) ?? "").trim();

  async function askForCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = value(event, "email");
    if ((await send("/auth/code", { email: address })).ok) {
      setEmail(address);
      setStep("code");
    }
  }

  async function checkCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if ((await send("/auth/code/verify", { email, code: value(event, "code") })).ok) enter();
  }

  async function resend() {
    if ((await send("/auth/code", { email })).ok) setNote("A new code is on its way. Earlier codes no longer work.");
  }

  async function withPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = value(event, "email");
    setEmail(address);
    const result = await send("/auth/password", { email: address, password: String(new FormData(event.currentTarget).get("password") ?? "") });
    if (result.ok) enter();
  }

  const change = (to: Step) => {
    setError("");
    setNote("");
    setStep(to);
  };

  return (
    <div className="mt-7">
      {(has("google") || has("github")) && (
        <div className="space-y-3">
          {has("google") && (
            <a href="/auth/login?method=google" className={outline}>
              <GoogleMark />
              Continue with Google
            </a>
          )}
          {has("github") && (
            <a href="/auth/login?method=github" className={outline}>
              <GitHubMark />
              Continue with GitHub
            </a>
          )}
          {(has("code") || has("password")) && (
            <div className="flex items-center gap-3 py-2 text-xs uppercase tracking-wide text-slate-500">
              <span className="h-px flex-1 bg-line" />
              or
              <span className="h-px flex-1 bg-line" />
            </div>
          )}
        </div>
      )}

      {step === "email" && (
        <form onSubmit={askForCode}>
          <label htmlFor="email" className="text-sm font-medium text-ink">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required defaultValue={email} placeholder="you@company.com" className={inputClass} />
          <button type="submit" disabled={busy} className={primary}>{busy ? "Sending" : "Email me a sign-in code"}</button>
          {has("password") && (
            <p className="mt-4 text-center text-sm">
              <button type="button" className={link} onClick={() => change("password")}>Use a password instead</button>
            </p>
          )}
        </form>
      )}

      {step === "code" && (
        <form onSubmit={checkCode}>
          <p className="text-sm leading-relaxed">
            We sent a 6-digit code to <span className="font-medium text-ink">{email}</span>. It works for 10 minutes.
          </p>
          <label htmlFor="code" className="mt-4 block text-sm font-medium text-ink">Code</label>
          <input
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]*"
            maxLength={9}
            required
            autoFocus
            className={`${inputClass} text-center text-lg tracking-[0.4em]`}
          />
          <button type="submit" disabled={busy} className={primary}>{busy ? "Checking" : "Sign in"}</button>
          <p className="mt-4 flex justify-between text-sm">
            <button type="button" className={link} disabled={busy} onClick={resend}>Send a new code</button>
            <button type="button" className={link} onClick={() => change("email")}>Use another email</button>
          </p>
        </form>
      )}

      {step === "password" && (
        <form onSubmit={withPassword}>
          <label htmlFor="email" className="text-sm font-medium text-ink">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required defaultValue={email} placeholder="you@company.com" className={inputClass} />
          <label htmlFor="password" className="mt-4 block text-sm font-medium text-ink">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
          <button type="submit" disabled={busy} className={primary}>{busy ? "Signing in" : "Sign in"}</button>
          {has("code") && (
            <p className="mt-4 text-center text-sm">
              <button type="button" className={link} onClick={() => change("email")}>No password? Get a code by email</button>
            </p>
          )}
        </form>
      )}

      {error && <p role="alert" className="mt-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {note && <p role="status" className="mt-4 rounded-md bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{note}</p>}
    </div>
  );
}
