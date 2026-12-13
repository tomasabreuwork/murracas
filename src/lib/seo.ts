import { company, services } from "@/content/site";

const city = company.address.city;

export const seo = {
  title: city
    ? `${company.name} — Serralharia e Soldadura em ${city} | Ferro e Inox`
    : `${company.name} — Serralharia, Soldadura e Trabalhos em Ferro e Inox`,
  description: city
    ? `Serralharia, soldadura, trabalhos em inox e estruturas metálicas em ${city} e arredores. Soluções por medida em ferro e aço inoxidável. Peça o seu orçamento.`
    : "Serralharia, soldadura, trabalhos em inox e estruturas metálicas. Soluções por medida em ferro e aço inoxidável, do pequeno detalhe à estrutura completa. Peça o seu orçamento.",
  keywords: [
    "serralharia",
    "serralheiro",
    "soldadura",
    "trabalhos em ferro",
    "trabalhos em inox",
    "aço inoxidável",
    "estruturas metálicas",
    "metalomecânica",
    "portões",
    "gradeamentos",
    "corrimãos inox",
    ...(city ? [`serralharia ${city}`, `soldadura ${city}`, `inox ${city}`] : []),
  ],
};

/** Dados estruturados schema.org para negócio local — só inclui o que existe. */
export function localBusinessJsonLd() {
  const a = company.address;
  const sameAs = Object.values(company.social).filter(Boolean);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "HomeAndConstructionBusiness"],
    "@id": `${company.siteUrl}/#empresa`,
    name: company.name,
    description: company.description,
    url: `${company.siteUrl}/`,
    image: `${company.siteUrl}/og-image.jpg`,
    knowsAbout: ["Serralharia", "Soldadura", "Aço inoxidável", "Estruturas metálicas", "Ferro"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Serviços",
      itemListElement: services.items.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.text },
      })),
    },
  };
  if (company.legalName) data.legalName = company.legalName;
  if (company.phone) data.telephone = company.phone;
  if (company.email) data.email = company.email;
  if (company.nif) data.vatID = company.nif;
  if (a.city || a.street) {
    data.address = {
      "@type": "PostalAddress",
      ...(a.street && { streetAddress: a.street }),
      ...(a.postalCode && { postalCode: a.postalCode }),
      ...(a.city && { addressLocality: a.city }),
      ...(a.region && { addressRegion: a.region }),
      addressCountry: a.country,
    };
  }
  if (company.areaServed.length) data.areaServed = company.areaServed.map((n) => ({ "@type": "City", name: n }));
  if (sameAs.length) data.sameAs = sameAs;
  return data;
}
