"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { account, PlatformError, PRODUCT, siteUrl } from "@/lib/platform";

export type CreateKeyState = { key?: string; name?: string; error?: string };

/** Creates an API key and returns it once; it cannot be shown again. */
export async function createKey(_previous: CreateKeyState, formData: FormData): Promise<CreateKeyState> {
  try {
    const created = await account<{ key: string; name: string }>(`/v1/products/${PRODUCT}/keys`, {
      method: "POST",
      body: JSON.stringify({ name: String(formData.get("name") ?? ""), expires_in_days: Number(formData.get("expires")) || undefined }),
    });
    revalidatePath("/dashboard");
    return { key: created.key, name: created.name };
  } catch (err) {
    if (err instanceof PlatformError) return { error: err.message };
    throw err;
  }
}

export async function revokeKey(id: string): Promise<void> {
  await account(`/v1/keys/${encodeURIComponent(id)}`, { method: "DELETE" }).catch((err) => {
    if (!(err instanceof PlatformError && err.status === 404)) throw err;
  });
  revalidatePath("/dashboard");
}

export type PlanState = { error?: string; note?: string };

/** Starts paying for a plan, or moves a running subscription to another plan. */
export async function choosePlan(_previous: PlanState, formData: FormData): Promise<PlanState> {
  const back = `${siteUrl}/dashboard?billing=done`;
  let next: string;
  try {
    const result = await account<{ checkout_url: string }>(`/v1/products/${PRODUCT}/checkout`, {
      method: "POST",
      body: JSON.stringify({ plan: String(formData.get("plan") ?? ""), return_url: back }),
    });
    next = result.checkout_url;
  } catch (err) {
    if (err instanceof PlatformError) return { error: err.message };
    throw err;
  }
  // A plan change needs no payment page and comes straight back; a new subscription opens the checkout page.
  if (new URL(next).origin !== new URL(siteUrl).origin) return { error: "The payment page could not be opened. Please try again." };
  redirect(next);
}

/** Cancels the paid plan. It keeps working until the end of the period already paid for. */
export async function cancelPlan(): Promise<PlanState> {
  try {
    await account(`/v1/products/${PRODUCT}/cancel`, { method: "POST", body: "{}" });
  } catch (err) {
    if (err instanceof PlatformError) return { error: err.message };
    throw err;
  }
  revalidatePath("/dashboard");
  return { note: "Your plan is cancelled. It keeps working until the end of the period you have paid for." };
}
