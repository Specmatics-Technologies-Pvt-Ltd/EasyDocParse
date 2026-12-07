import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { callbackUrl, platform, PRODUCT, siteUrl, STATE_COOKIE } from "@/lib/platform";

export async function GET() {
  const state = randomBytes(24).toString("base64url");
  try {
    const { url } = await platform<{ url: string }>(
      `/v1/auth/url?redirect_uri=${encodeURIComponent(callbackUrl)}&state=${state}&product=${PRODUCT}`,
    );
    const response = NextResponse.redirect(url);
    // Checked on return, so a sign-in started elsewhere cannot be finished here.
    response.cookies.set(STATE_COOKIE, state, { httpOnly: true, sameSite: "lax", path: "/auth", maxAge: 600, secure: siteUrl.startsWith("https") });
    return response;
  } catch {
    return NextResponse.redirect(`${siteUrl}/signin?reason=unreachable`);
  }
}
