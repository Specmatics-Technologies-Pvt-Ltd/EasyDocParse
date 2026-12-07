import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/platform";

const refuse = (status: number, code: string, message: string) => NextResponse.json({ error: { code, message } }, { status });

/** The progress or result of a document the signed-in customer sent from the playground. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const apiUrl = process.env.EASYDOCPARSE_API_URL;
  if (!apiUrl) return refuse(503, "playground_unavailable", "The playground is not connected to the API on this server.");
  const session = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!session) return refuse(401, "signed_out", "Sign in to try a document.");
  const { id } = await params;
  if (!/^[A-Za-z0-9_]{1,64}$/.test(id)) return refuse(404, "not_found", "No such extraction.");
  try {
    const response = await fetch(`${apiUrl.replace(/\/$/, "")}/v1/extractions/${id}`, {
      headers: { Authorization: `Bearer ${session}` },
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    const body = await response.json().catch(() => null);
    if (!body) throw new Error("The API did not return JSON.");
    return NextResponse.json(body, { status: response.status });
  } catch (error) {
    console.error("Playground could not reach the API", error);
    return refuse(502, "api_unreachable", "The API could not be reached. Try again in a moment.");
  }
}
