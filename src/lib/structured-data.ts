import { SOCIALS, PROFILE } from "./constants";
import { isIsoDate } from "./dates";

const SITE_URL = SOCIALS.personal.site;

const SKILLS = [
  "Arquitetura de Software", "IA Generativa", "LLM", "OpenAI", "RAG",
  "Prompt Engineering", "n8n", "Python", "Node.js", "TypeScript",
  "React", "Angular", "Next.js", "JavaScript", "TailwindCSS",
  "C#", "AWS Lambda", "Docker", "Git",
  "SharePoint", "SQL Server", "MySQL", "HTML5", "CSS3",
];

export function personJsonLd(educations: { institution: string }[], summary?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PROFILE.fullName,
    alternateName: [PROFILE.name, PROFILE.handle],
    jobTitle: PROFILE.title,
    url: SITE_URL,
    image: `${SITE_URL}/RenatoBezerra.avif`,
    sameAs: [
      SOCIALS.personal.linkedin,
      SOCIALS.personal.github,
      SOCIALS.personal.insta,
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Paulista",
      addressRegion: "PE",
      addressCountry: "BR",
    },
    description: summary?.slice(0, 300) ?? PROFILE.title,
    knowsAbout: SKILLS,
    ...(educations.length > 0
      ? {
          alumniOf: educations.map((edu) => ({
            "@type": "EducationalOrganization",
            name: edu.institution,
          })),
        }
      : {}),
    workLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Recife",
        addressRegion: "PE",
        addressCountry: "BR",
      },
    },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: `${PROFILE.fullName} — Portfólio`,
    url: SITE_URL,
    description: `${PROFILE.name} — ${PROFILE.title}.`,

  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Unificando",
    url: SOCIALS.unificando.site,
    description:
      "Laboratório de produtos e P&D: ferramentas de IA aplicada, automação, utilitários e pacotes open source no npm.",
    sameAs: [SOCIALS.unificando.insta, SOCIALS.unificando.github],
  };
}

export function serviceJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Engenharia de Software, IA Aplicada & Automação",
    provider: {
      "@type": "Person",
      name: PROFILE.name,
      url: SITE_URL,
    },
    areaServed: [{ "@type": "Country", name: "Brasil" }, "Worldwide"],
    description:
      "Engenharia de software com IA aplicada e automação (LLMs, RAG, n8n, agentes), arquitetura e front-end (React, Angular, Next.js) para produtos digitais de alta performance.",
  };
}

export function projectJsonLd(project: {
  name: string;
  description: string;
  url: string;
  image?: string;
  mainEntityOfPage?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: project.description,
    url: project.url,
    ...(project.image ? { image: project.image } : {}),
    ...(project.mainEntityOfPage
      ? { mainEntityOfPage: { "@type": "WebPage", "@id": project.mainEntityOfPage } }
      : {}),
    author: {
      "@type": "Person",
      name: PROFILE.name,
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; item: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.item}`,
    })),
  };
}

export function articleJsonLd(article: {
  title: string;
  description: string;
  url: string;
  publishedTime: string;
  modifiedTime?: string;
  image?: string;
  tags: string[];
}) {
  const validPublished = isIsoDate(article.publishedTime) ? article.publishedTime : undefined;
  const validModified = article.modifiedTime && isIsoDate(article.modifiedTime) ? article.modifiedTime : validPublished;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    url: article.url,
    mainEntityOfPage: { "@type": "WebPage", "@id": article.url },
    image: article.image ?? `${SITE_URL}/og-image.jpg`,
    ...(validPublished ? { datePublished: validPublished } : {}),
    ...(validModified ? { dateModified: validModified } : {}),
    author: {
      "@type": "Person",
      name: PROFILE.name,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Person",
      name: PROFILE.name,
      url: SITE_URL,
    },
    keywords: article.tags.join(", "),
  };
}
