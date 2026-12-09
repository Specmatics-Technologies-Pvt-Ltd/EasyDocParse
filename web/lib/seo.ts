import { plans, product } from "@/lib/content";

/** The one address search engines should know this site by. */
export const SITE = "https://easydocparse.com";

const organization = {
  "@type": "Organization",
  "@id": `${SITE}/#organization`,
  name: product.name,
  url: SITE,
  logo: `${SITE}/icon.svg`,
  email: product.email,
  sameAs: [product.github],
  parentOrganization: { "@type": "Organization", name: product.legalName, url: product.parent.url },
};

/** Who we are, what the site is and what the product costs, in the form search engines read. */
export const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [
    organization,
    { "@type": "WebSite", "@id": `${SITE}/#website`, url: SITE, name: product.name, description: product.description, publisher: { "@id": organization["@id"] } },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE}/#software`,
      name: product.name,
      description: product.description,
      url: SITE,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Any",
      license: "https://www.gnu.org/licenses/agpl-3.0.html",
      codeRepository: product.github,
      publisher: { "@id": organization["@id"] },
      offers: plans.map((plan) => ({
        "@type": "Offer",
        name: `${plan.name} plan`,
        price: plan.price.replace(/[^0-9.]/g, ""),
        priceCurrency: "USD",
        description: plan.pages,
        url: `${SITE}/pricing`,
      })),
    },
  ],
};

/** Questions and answers that are shown on the page, marked up as a FAQ. */
export const faqGraph = (items: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
});

/** The trail from the home page to this page. */
export const breadcrumbs = (trail: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", path: "/" }, ...trail].map((step, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: step.name,
    item: `${SITE}${step.path}`,
  })),
});
