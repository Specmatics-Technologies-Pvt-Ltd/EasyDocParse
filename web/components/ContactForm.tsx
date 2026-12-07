"use client";

import { useState, type FormEvent } from "react";

const TOPICS = ["A question", "A document that is not reading well", "A preset request", "Security or compliance", "Something else"];

type Status = { state: "idle" | "sending" | "sent" } | { state: "error"; message: string; fields?: Record<string, string> };

const inputClass =
  "mt-1.5 w-full rounded-md border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

export function ContactForm({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const errors = status.state === "error" ? (status.fields ?? {}) : {};

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus({ state: "sending" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus({ state: "error", message: body.message ?? "Something went wrong. Please try again.", fields: body.fields });
        return;
      }
      form.reset();
      setStatus({ state: "sent" });
    } catch {
      setStatus({ state: "error", message: "We could not reach the server. Check your connection and try again." });
    }
  }

  if (status.state === "sent") {
    return (
      <div className="panel-in rounded-lg border border-emerald-300 bg-emerald-50 p-8" role="status">
        <h2 className="text-xl font-semibold text-emerald-900">Thank you, your message is with us.</h2>
        <p className="mt-2 text-emerald-900">It went to the engineering team. We reply to the address you gave.</p>
        <button type="button" className="mt-6 text-sm font-semibold text-accent hover:underline" onClick={() => setStatus({ state: "idle" })}>
          Send another message
        </button>
      </div>
    );
  }

  const error = (name: string) =>
    errors[name] ? <p id={`${name}-error`} className="mt-1.5 text-sm text-red-700">{errors[name]}</p> : null;
  const described = (name: string) => (errors[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {});

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-lg border border-line p-7">
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-sm font-medium text-ink">Your name</label>
          <input id="name" name="name" autoComplete="name" required className={inputClass} {...described("name")} />
          {error("name")}
        </div>
        <div>
          <label htmlFor="email" className="text-sm font-medium text-ink">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} {...described("email")} />
          {error("email")}
        </div>
      </div>
      <div className="mt-5">
        <label htmlFor="topic" className="text-sm font-medium text-ink">What is it about?</label>
        <select id="topic" name="topic" className={inputClass} defaultValue={TOPICS[0]}>
          {TOPICS.map((topic) => (
            <option key={topic}>{topic}</option>
          ))}
        </select>
      </div>
      <div className="mt-5">
        <label htmlFor="message" className="text-sm font-medium text-ink">Message</label>
        <textarea id="message" name="message" rows={6} required className={inputClass} {...described("message")} />
        {error("message")}
      </div>
      {/* Hidden from people; automated form fillers complete it and are ignored. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {status.state === "error" ? (
        <p role="alert" className="mt-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">{status.message}</p>
      ) : null}
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status.state === "sending"}
          className="rounded-md bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-dark disabled:opacity-60"
        >
          {status.state === "sending" ? "Sending" : "Send message"}
        </button>
        <p className="text-sm">
          Or write to <a href={`mailto:${email}`} className="font-medium text-accent underline-offset-4 hover:underline">{email}</a>
        </p>
      </div>
    </form>
  );
}
