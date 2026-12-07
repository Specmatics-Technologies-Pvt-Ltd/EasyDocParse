import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/platform";

/** Tells the header whether this browser has a session cookie. The dashboard itself still checks the session. */
export async function GET(request: NextRequest) {
  return NextResponse.json({ signed_in: Boolean(request.cookies.get(SESSION_COOKIE)?.value) }, { headers: { "cache-control": "no-store" } });
}
