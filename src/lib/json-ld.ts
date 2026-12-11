import { getPublicEnv } from "../config/public-env";
import { services } from "../data/services";

const defaultSiteUrl = "https://tanapol-foundry.vercel.app";

export function buildJsonLd() {
  const siteUrl = (getPublicEnv().siteUrl ?? defaultSiteUrl).replace(/\/$/, "");
  const serviceNodes = services.map((service) => ({
    "@type": "Service",
    "@id": `${siteUrl}/#service-${service.id}`,
    name: service.title,
    description: service.description,
    provider: { "@id": `${siteUrl}/#organization` },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${service.title} packages`,
      itemListElement: service.packages.map((item) => ({
        "@type": "Offer",
        name: item.name,
        description: item.note ?? item.sla,
        price: item.priceFrom,
        priceCurrency: "THB",
        itemOffered: { "@type": "Service", name: item.name }
      }))
    }
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": `${siteUrl}/#organization`,
        name: "Tanapol Foundry",
        url: siteUrl,
        description: "Human-led engineering with a Dual-AI quality process."
      },
      {
        "@type": "OfferCatalog",
        "@id": `${siteUrl}/#service-catalog`,
        name: "Engineering services and packages",
        itemListElement: serviceNodes
      }
    ]
  };
}

export function serializeJsonLd(value: unknown = buildJsonLd()): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
