"use client";

import { useActionState, useState } from "react";
import { createKey, revokeKey, type CreateKeyState } from "@/app/dashboard/actions";

export type KeyInfo = { id: string; name: string; prefix: string; created_at: string; last_used_at: string | null; expires_at: string | null };

const day = (value: string) => new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(value));

export function KeyManager({ keys }: { keys: KeyInfo[] }) {
  const [state, create, creating] = useActionState<CreateKeyState, FormData>(createKey, {});
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);

  return (
    <div>
      {state.key && (
        <div role="status" className="mb-6 rounded-lg border border-emerald-300 bg-emerald-50 p-5">
          <p className="font-semibold text-emerald-900">Your new key “{state.name}”. Copy it now: it will not be shown again.</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <code className="min-w-0 flex-1 break-all rounded-md bg-white px-3 py-2 font-mono text-sm text-ink">{state.key}</code>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(state.key!);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-ink-soft"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      )}
      {state.error && (
        <p role="alert" className="mb-6 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">{state.error}</p>
      )}

      {keys.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-mist text-xs uppercase tracking-wide">
                {["Name", "Starts with", "Created", "Last used", "Expires", ""].map((head) => (
                  <th key={head} scope="col" className="px-4 py-2.5 font-medium">{head || <span className="sr-only">Actions</span>}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {keys.map((key) => (
                <tr key={key.id}>
                  <td className="px-4 py-3 font-medium text-ink">{key.name}</td>
                  <td className="px-4 py-3 font-mono text-xs">{key.prefix}…</td>
                  <td className="whitespace-nowrap px-4 py-3">{day(key.created_at)}</td>
                  <td className="whitespace-nowrap px-4 py-3">{key.last_used_at ? day(key.last_used_at) : "Never"}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {!key.expires_at ? "Never" : new Date(key.expires_at) < new Date() ? <span className="font-semibold text-red-700">Expired {day(key.expires_at)}</span> : day(key.expires_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {confirming === key.id ? (
                      <form action={revokeKey.bind(null, key.id)} className="inline-flex items-center gap-3">
                        <span className="text-xs">Anything using it stops working.</span>
                        <button className="font-semibold text-red-700 hover:text-red-900">Revoke</button>
                        <button type="button" onClick={() => setConfirming(null)} className="hover:text-ink">Keep</button>
                      </form>
                    ) : (
                      <button type="button" onClick={() => setConfirming(key.id)} className="text-red-700 hover:text-red-900">Revoke</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-line px-5 py-8 text-center text-sm">You have no API keys yet. Create one to make your first request.</p>
      )}

      <form action={create} className="mt-5 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="key-name" className="block text-xs font-medium uppercase tracking-wide">Name for the new key</label>
          <input id="key-name" name="name" maxLength={60} placeholder="e.g. production server" className="mt-1.5 w-64 rounded-md border border-line px-3.5 py-2.5 text-sm text-ink placeholder:text-body/60" />
        </div>
        <div>
          <label htmlFor="key-expires" className="block text-xs font-medium uppercase tracking-wide">Expires</label>
          <select id="key-expires" name="expires" defaultValue="" className="mt-1.5 rounded-md border border-line bg-white px-3 py-2.5 text-sm text-ink">
            <option value="">Never</option>
            <option value="30">In 30 days</option>
            <option value="90">In 90 days</option>
            <option value="365">In 1 year</option>
          </select>
        </div>
        <button disabled={creating} className="rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-dark disabled:opacity-60">
          {creating ? "Creating…" : "Create API key"}
        </button>
      </form>
    </div>
  );
}
