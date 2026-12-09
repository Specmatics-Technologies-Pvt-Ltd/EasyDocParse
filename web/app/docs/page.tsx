import type { Metadata } from "next";
import { DocBody } from "@/components/DocBody";

export const metadata: Metadata = { title: "API quickstart: extract a document in one request", description: "Create an API key, send a PDF with a schema and read the JSON that comes back. Examples in curl, Node and Python." };

export default function DocsHome() {
  return <DocBody slug="" />;
}
