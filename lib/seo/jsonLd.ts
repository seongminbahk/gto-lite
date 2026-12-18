import { REPO_URL, SITE_NAME, siteUrl } from "@/lib/siteUrl";
import { siteCopy } from "./siteCopy";

const ALTERNATE_NAMES = ["GTO Lite", "gtoLite", "gtolite", "gto lite"];

/**
 * schema.org Organization: the brand behind the site, with its logo and its
 * other homes. Search engines learn "GTOLite" as one name from these links,
 * rather than correcting it to a similar word.
 */
export function organizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl()}/#organization`,
    name: SITE_NAME,
    alternateName: ALTERNATE_NAMES,
    url: `${siteUrl()}/`,
    logo: `${siteUrl()}/icon.png`,
    sameAs: [REPO_URL],
  };
}

const PUBLISHER = () => ({ "@id": `${siteUrl()}/#organization` });

/** schema.org description of the site as a free web app, for search engines. */
export function softwareApplicationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    url: siteUrl(),
    description: siteCopy("en").description,
    applicationCategory: "GameApplication",
    operatingSystem: "Web browser",
    inLanguage: ["en", "ko"],
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    sameAs: [REPO_URL],
    publisher: PUBLISHER(),
  };
}

/**
 * schema.org WebSite: the name Google shows above a result. Without it Google
 * may fall back to the host's name, which on a vercel.app address is "Vercel".
 */
export function websiteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: ALTERNATE_NAMES,
    url: `${siteUrl()}/`,
    inLanguage: ["en", "ko"],
    publisher: PUBLISHER(),
  };
}

/** JSON for a <script type="application/ld+json">, with `<` escaped so no string in it can close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** schema.org breadcrumbs: each item a name and an absolute or site-relative address. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: new URL(item.path, siteUrl()).toString() })),
  };
}

/** schema.org questions and answers, the same ones the page shows. */
export function faqJsonLd(faq: { question: string; answer: string }[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
  };
}

/** schema.org glossary: the page's terms, each anchored on the page by its id. */
export function definedTermSetJsonLd(name: string, path: string, terms: { id: string; name: string; description: string }[]): Record<string, unknown> {
  const url = new URL(path, siteUrl()).toString();
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    name,
    url,
    hasDefinedTerm: terms.map((t) => ({ "@type": "DefinedTerm", name: t.name, description: t.description, url: `${url}#${t.id}` })),
  };
}
