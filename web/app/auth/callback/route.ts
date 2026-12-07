import { NextResponse, type NextRequest } from "next/server";
import { callbackUrl, platform, PlatformError, PRODUCT, SESSION_COOKIE, siteUrl, STATE_COOKIE } from "@/lib/platform";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const expected = request.cookies.get(STATE_COOKIE)?.value;
  if (!code || !state || !expected || state !== expected) {
    return NextResponse.redirect(`${siteUrl}/signin?reason=state`);
  }
  try {
    const session = await platform<{ token: string; expires_at: string }>("/v1/auth/exchange", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code, redirect_uri: callbackUrl, product: PRODUCT }),
    });
    const response = NextResponse.redirect(`${siteUrl}/dashboard`);
    response.cookies.set(SESSION_COOKIE, session.token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      expires: new Date(session.expires_at),
      secure: siteUrl.startsWith("https"),
    });
    response.cookies.delete({ name: STATE_COOKIE, path: "/auth" });
    return response;
  } catch (err) {
    const reason = err instanceof PlatformError && err.code === "email_in_use" ? "email_in_use" : "failed";
    return NextResponse.redirect(`${siteUrl}/signin?reason=${reason}`);
  }
}
