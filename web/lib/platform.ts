import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/** This product's id at the shared platform. */
export const PRODUCT = "easydocparse";
export const SESSION_COOKIE = "edp_session";
export const STATE_COOKIE = "edp_signin_state";

export const platformUrl = (process.env.PLATFORM_API_URL ?? "http://localhost:8788").replace(/\/$/, "");
export const siteUrl = (process.env.SITE_URL ?? "http://localhost:3220").replace(/\/$/, "");
export const callbackUrl = `${siteUrl}/auth/callback`;

export class PlatformError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Calls the platform service without a session. Used during sign-in. */
export async function platform<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${platformUrl}${path}`, { ...init, cache: "no-store" });
  } catch {
    throw new PlatformError(503, "platform_unreachable", "Accounts are unavailable right now. Please try again in a moment.");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new PlatformError(res.status, body.error?.code ?? "error", body.error?.message ?? `HTTP ${res.status}`);
  return body as T;
}

/** Calls the platform service as the signed-in customer, sending them to sign in if they are not. */
export async function account<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) redirect("/signin");
  try {
    return await platform<T>(path, {
      ...init,
      headers: { ...init.headers, authorization: `Bearer ${token}`, ...(init.body ? { "content-type": "application/json" } : {}) },
    });
  } catch (err) {
    if (err instanceof PlatformError && err.status === 401) redirect("/signin");
    throw err;
  }
}
