"use server";

import { revalidatePath } from "next/cache";
import { account, PlatformError, PRODUCT } from "@/lib/platform";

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
