import { DocsNav } from "@/components/DocsNav";
import { Container } from "@/components/ui";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <Container className="grid gap-10 py-12 lg:grid-cols-[13rem_1fr] lg:py-16">
      <DocsNav />
      <div className="min-w-0 max-w-3xl">{children}</div>
    </Container>
  );
}
