import { NextResponse } from "next/server";
import { product } from "@/lib/content";

const TOPICS = ["A question", "A document that is not reading well", "A preset request", "Security or compliance", "Something else"];
const HOUR = 60 * 60 * 1000;
const MAX_PER_HOUR = 5;
/** Recent sends per address, to slow down abuse. Kept in memory: enough for one small site. */
const recent = new Map<string, number[]>();

const refuse = (status: number, message: string, fields?: Record<string, string>) => NextResponse.json({ message, fields }, { status });
const escape = (value: string) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Emails a message from the contact page to the team, with the visitor as the reply-to. Needs RESEND_API_KEY. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return refuse(400, "The form could not be read. Please try again.");
  const text = (key: string) => (typeof body[key] === "string" ? (body[key] as string).trim() : "");
  // A field people never see. Only automated form fillers complete it; they are told all went well.
  if (text("website")) return NextResponse.json({ ok: true });

  const name = text("name");
  const email = text("email");
  const topic = TOPICS.includes(text("topic")) ? text("topic") : TOPICS[0]!;
  const message = text("message");
  const fields: Record<string, string> = {};
  if (!name || name.length > 120) fields.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) fields.email = "Enter an email address we can reply to.";
  if (message.length < 10) fields.message = "Tell us a little more, at least a sentence.";
  if (message.length > 5000) fields.message = "Please keep the message under 5,000 characters.";
  if (Object.keys(fields).length) return refuse(400, "Please check the marked fields.", fields);

  const who = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const times = (recent.get(who) ?? []).filter((t) => now - t < HOUR);
  if (times.length >= MAX_PER_HOUR) return refuse(429, `You have sent several messages in the last hour. Please email ${product.email} instead.`);
  recent.set(who, [...times, now]);

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return refuse(503, `The form is not available right now. Please email ${product.email}.`);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? "EasyDocParse <notifications@specmatics.ai>",
        to: [process.env.CONTACT_TO ?? product.email],
        reply_to: email,
        subject: `EasyDocParse contact: ${topic}`,
        text: `From: ${name} <${email}>\nTopic: ${topic}\n\n${message}`,
        html: `<p><strong>From:</strong> ${escape(name)} &lt;${escape(email)}&gt;<br><strong>Topic:</strong> ${escape(topic)}</p><p style="white-space:pre-wrap">${escape(message)}</p>`,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`Resend answered ${response.status}: ${await response.text()}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact message was not sent", error);
    return refuse(502, `We could not send your message. Please try again, or email ${product.email}.`);
  }
}
