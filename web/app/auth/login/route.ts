import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { callbackUrl, platform, PRODUCT, siteUrl, STATE_COOKIE } from "@/lib/platform";

export async function GET(request: NextRequest) {
  // "google" or "github" goes straight to that service; anything else opens the hosted sign-in page.
  const asked = request.nextUrl.searchParams.get("method");
  const method = asked === "google" || asked === "github" ? `&method=${asked}` : "";
  const state = randomBytes(24).toString("base64url");
  try {
    const { url } = await platform<{ url: string }>(
      `/v1/auth/url?redirect_uri=${encodeURIComponent(callbackUrl)}&state=${state}&product=${PRODUCT}${method}`,
    );
    const response = NextResponse.redirect(url);
    // Checked on return, so a sign-in started elsewhere cannot be finished here.
    response.cookies.set(STATE_COOKIE, state, { httpOnly: true, sameSite: "lax", path: "/auth", maxAge: 600, secure: siteUrl.startsWith("https") });
    return response;
  } catch {
    return NextResponse.redirect(`${siteUrl}/signin?reason=unreachable`);
  }
}
