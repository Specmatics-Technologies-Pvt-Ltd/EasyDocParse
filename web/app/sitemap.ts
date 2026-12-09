import type { MetadataRoute } from "next";
import { capabilities, docPages, presets, useCases } from "@/lib/content";
import { competitors } from "@/lib/compare";
import { SITE } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly" = "monthly") => ({
    url: `${SITE}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });
  return [
    page("", 1, "weekly"),
    page("/product", 0.9),
    page("/pricing", 0.9),
    page("/presets", 0.9),
    page("/docs", 0.9),
    page("/accuracy", 0.8),
    page("/compare", 0.8),
    page("/use-cases", 0.8),
    ...presets.map((preset) => page(`/presets/${preset.name}`, 0.8)),
    ...competitors.map((competitor) => page(`/compare/${competitor.slug}`, 0.8)),
    ...capabilities.map((capability) => page(`/product/${capability.slug}`, 0.7)),
    ...useCases.map((useCase) => page(`/use-cases/${useCase.slug}`, 0.7)),
    ...docPages.filter((doc) => doc.slug).map((doc) => page(`/docs/${doc.slug}`, 0.7)),
    page("/security", 0.6),
    page("/roadmap", 0.5),
    page("/about", 0.5),
    page("/contact", 0.5),
    page("/terms", 0.2, "yearly"),
    page("/privacy", 0.2, "yearly"),
    page("/refunds", 0.2, "yearly"),
  ];
}
