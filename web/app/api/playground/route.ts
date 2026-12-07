import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/platform";

const MAX_BYTES = 20 * 1024 * 1024;
export const maxDuration = 180;

const refuse = (status: number, code: string, message: string) => NextResponse.json({ error: { code, message } }, { status });

/**
 * Forwards a playground upload to the EasyDocParse API as the signed-in customer, so the pages
 * count against their own plan and no API key reaches the browser. Needs EASYDOCPARSE_API_URL.
 */
export async function POST(request: Request) {
  const apiUrl = process.env.EASYDOCPARSE_API_URL;
  if (!apiUrl) return refuse(503, "playground_unavailable", "The playground is not connected to the API on this server.");
  const session = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!session) return refuse(401, "signed_out", "Sign in to try a document.");

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const schema = form?.get("schema");
  if (!(file instanceof File) || file.size === 0) return refuse(400, "missing_file", "Choose a document first.");
  if (file.size > MAX_BYTES) {
    return refuse(413, "file_too_large", "The playground accepts files up to 20 MB. The API itself accepts up to 50 MB.");
  }
  if (typeof schema !== "string" || !schema.trim()) return refuse(400, "missing_schema", "Choose a preset or describe your fields.");

  const upstream = new FormData();
  upstream.append("file", file, file.name);
  upstream.append("schema", schema);
  if (form?.get("async") === "true") upstream.append("async", "true");
  try {
    const response = await fetch(`${apiUrl.replace(/\/$/, "")}/v1/extract`, {
      method: "POST",
      headers: { Authorization: `Bearer ${session}` },
      body: upstream,
      signal: AbortSignal.timeout(175_000),
    });
    const body = await response.json().catch(() => null);
    if (!body) throw new Error("The API did not return JSON.");
    return NextResponse.json(body, { status: response.status });
  } catch (error) {
    console.error("Playground could not reach the API", error);
    return refuse(502, "api_unreachable", "The API could not be reached. Try again in a moment.");
  }
}
