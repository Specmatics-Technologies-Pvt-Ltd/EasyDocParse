import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocBody } from "@/components/DocBody";
import { docPages } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => docPages.filter((page) => page.slug).map((page) => ({ slug: page.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = docPages.find((item) => item.slug === slug);
  return page ? { title: `${page.title} | Docs`, description: page.summary } : {};
}

export default async function DocPage({ params }: Props) {
  const { slug } = await params;
  if (!docPages.some((page) => page.slug === slug && slug)) notFound();
  return <DocBody slug={slug} />;
}
