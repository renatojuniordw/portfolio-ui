import { Award, Star, Calendar } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageLayout } from "@/components/layout/PageLayout";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { courseLabel } from "@/lib/education";
import { getHubEducation } from "@/lib/hub/data";

export const revalidate = 300; // o build roda sem o hub; o conteúdo entra na revalidação

export async function generateMetadata() {
  const { educations, certifications } = await getHubEducation();
  return buildMetadata({
    title: "Certificações | Renato Bezerra — Engenheiro de Software",
    description: [
      "Formação acadêmica e certificações profissionais de Renato Bezerra.",
      educations.map(courseLabel).join("; "),
      certifications.map((c) => c.name).join("; "),
    ]
      .filter(Boolean)
      .join(" "),
    path: "/certificacoes",
  });
}

export default async function CertificacoesPage() {
  const { educations, certificationsIntro, certifications } = await getHubEducation();
  const breadcrumbs = [
    { name: "Home", item: "/" },
    { name: "Certificações", item: "/certificacoes" },
  ];

  return (
    <PageLayout maxWidth="4xl">
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />

      <PageHeader
        title="Certificações"
        description="Formação acadêmica e certificações que consolidam minha base técnica."
      />

      <section aria-labelledby="education-title" className="mb-20">
        <h2
          id="education-title"
          className="text-2xl font-display font-bold mb-8 flex items-center gap-3"
        >
          <Award className="text-tech" size={28} aria-hidden="true" />
          Formação Acadêmica
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {educations.map((edu, index) => (
            <article
              key={index}
              className="p-8 project-card hover:border-text transition-colors"
            >
              <span className="text-sm font-medium text-muted uppercase tracking-widest flex flex-wrap items-center gap-3 mb-3">
                {edu.period && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    {edu.period}
                  </span>
                )}
                {edu.inProgress && (
                  <span className="inline-flex items-center rounded-full border border-ia/30 bg-ia/5 px-3 py-1 text-xs font-medium normal-case tracking-normal text-ia">
                    Cursando
                  </span>
                )}
              </span>
              <h3 className="text-lg font-medium text-text mb-2">
                {edu.degree}
              </h3>
              <p className="text-text-secondary text-sm">{edu.institution}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="certs-title">
        <h2
          id="certs-title"
          className="text-2xl font-display font-bold mb-4 flex items-center gap-3"
        >
          <Star className="text-tech" size={28} aria-hidden="true" />
          Certificações Profissionais
        </h2>
        <p className="text-text-secondary mb-8">
          {certificationsIntro}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certifications.map((cert, index) => (
            <article
              key={index}
              className="p-8 project-card hover:border-text transition-colors"
            >
              {cert.issuer && (
                <span className="text-xs font-medium text-muted uppercase tracking-widest block mb-3">
                  {cert.issuer}
                </span>
              )}
              <h3 className="text-base font-medium text-text mb-2">
                {cert.name}
              </h3>
              {cert.year && (
                <p className="text-text-secondary text-sm">
                  Certificado em {cert.year}
                </p>
              )}
              {cert.description && (
                <p className="text-text-secondary text-sm mt-3">
                  {cert.description}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>
    </PageLayout>
  );
}
