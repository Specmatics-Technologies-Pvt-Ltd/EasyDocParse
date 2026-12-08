import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { refunds } from "@/lib/legal";

export const metadata: Metadata = { title: "Refund and cancellation policy", description: "How to cancel an EasyDocParse plan, and when a payment is refunded." };

export default function RefundsPage() {
  return <LegalPage title="Refund and cancellation policy" intro="How to cancel a paid plan, and when we give money back." sections={refunds} />;
}
