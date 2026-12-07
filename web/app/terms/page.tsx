import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { terms } from "@/lib/legal";

export const metadata: Metadata = { title: "Terms of service", description: "The terms for using the EasyDocParse website, dashboard and API." };

export default function TermsPage() {
  return <LegalPage title="Terms of service" intro="The rules for using EasyDocParse, written to be read." sections={terms} />;
}
