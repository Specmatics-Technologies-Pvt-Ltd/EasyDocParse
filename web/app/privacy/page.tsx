import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { privacy } from "@/lib/legal";

export const metadata: Metadata = { title: "Privacy policy", description: "What EasyDocParse stores about you and your documents, who processes it, and for how long." };

export default function PrivacyPage() {
  return <LegalPage title="Privacy policy" intro="What we store about you and your documents, who else handles it, and for how long." sections={privacy} />;
}
