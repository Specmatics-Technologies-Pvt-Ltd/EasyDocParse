import type { Metadata } from "next";
import { DocBody } from "@/components/DocBody";

export const metadata: Metadata = { title: "Quickstart", description: "Make your first EasyDocParse request in a few minutes." };

export default function DocsHome() {
  return <DocBody slug="" />;
}
