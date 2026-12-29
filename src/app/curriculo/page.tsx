import { FileText, Award, Star } from "lucide-react";
import type { ReactNode } from "react";
import { SplitText } from "@/components/fx/SplitText";
import { PROFILE, getYearsOfExperience } from "@/lib/constants";
import { courseLabel } from "@/lib/education";
import { getHubEducation, getHubProfile } from "@/lib/hub/data";
import { PageLayout } from "@/components/layout/PageLayout";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { PrintButton } from "@/components/ui/PrintButton";

function FormattedText({ text }: { text: string }): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}


export const revalidate = 300; // o build roda sem o hub; o conteúdo entra na revalidação

export async function generateMetadata() {
  const [{ educations }, profile] = await Promise.all([getHubEducation(), getHubProfile()]);
  const companies = [...new Set(profile?.experiences.map((e) => e.company.split(" (")[0]).slice(0, 3))];
  return buildMetadata({
    title: "Currículo | Renato Bezerra — Engenheiro de Software",
    description: [
      `Currículo profissional de Renato Bezerra: Engenheiro de Software com +${getYearsOfExperience()} anos de experiência em IA aplicada, automação, front-end e arquitetura.`,
      companies.length ? `Experiência: ${companies.join(", ")}.` : "",
      educations.length ? `Formação: ${educations.map(courseLabel).join("; ")}.` : "",
    ]
      .filter(Boolean)
      .join(" "),
    path: "/curriculo",
    keywords: ["Currículo", "Renato Bezerra", "Software Engineer", "Experiência", ...companies],
  });
}

export default async function CurriculoPage() {
  const [{ educations, certifications }, profile] = await Promise.all([getHubEducation(), getHubProfile()]);
  const breadcrumbs = [
    { name: "Home", item: "/" },
    { name: "Currículo", item: "/curriculo" },
  ];

  return (
    <PageLayout maxWidth="4xl">
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
        <div className="flex-1">
          <SplitText
            as="h1"
            text="Currículo"
            className="text-4xl md:text-6xl font-display font-bold mb-4"
          />
          <p className="text-xl text-text-secondary">{PROFILE.title}</p>
        </div>
        <div className="flex shrink-0">
          <PrintButton />
        </div>
      </header>


      <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
        <div className="md:col-span-2 space-y-12">
          <section aria-labelledby="experience-title">
            <h2
              id="experience-title"
              className="text-xl font-display font-bold mb-6 flex items-center gap-2"
            >
              <FileText className="text-tech" size={24} aria-hidden="true" />{" "}
              Experiência Profissional
            </h2>
            <div className="flex flex-col border-t border-border mt-4">
              {!profile && <p className="py-8 text-text-secondary">Experiência indisponível no momento.</p>}
              {profile?.experiences.map((exp, index) => (
                <article key={index} className="flex flex-col md:flex-row gap-6 py-8 border-b border-border">
                  <div className="md:w-1/3 shrink-0">
                    <time className="text-sm text-text-secondary font-medium block mb-1">
                      {exp.period}
                    </time>
                    <p className="text-sm font-medium text-text">
                      {exp.company}
                    </p>
                  </div>
                  <div className="md:w-2/3">
                    <h3 className="text-lg font-medium text-text mb-3">{exp.role}</h3>
                    <ul className="space-y-3 text-sm text-text-secondary">
                      {exp.responsibilities.map((resp, i) => (
                        <li key={i} className="flex gap-3 items-start">
                          <span aria-hidden="true" className="mt-2 block w-1.5 h-1.5 shrink-0 rounded-full bg-border"></span>
                          <span className="leading-relaxed"><FormattedText text={resp} /></span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="education-title">
            <h2
              id="education-title"
              className="text-xl font-display font-bold mb-6 flex items-center gap-2"
            >
              <Award className="text-tech" size={24} aria-hidden="true" />{" "}
              Formação Acadêmica
            </h2>
            <div className="space-y-6">
              {educations.map((edu, index) => (
                <article key={index}>
                  <h3 className="font-bold">
                    {edu.degree}
                    {edu.inProgress && (
                      <span className="ml-2 inline-flex items-center rounded-full border border-ia/30 bg-ia/5 px-2.5 py-0.5 align-middle text-xs font-medium text-ia">
                        Cursando
                      </span>
                    )}
                  </h3>
                  <p className="text-text-secondary text-sm">
                    {edu.institution} {edu.period && `· ${edu.period}`}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-12">
          <section aria-labelledby="certs-title">
            <h2
              id="certs-title"
              className="text-xl font-display font-bold mb-6 flex items-center gap-2"
            >
              <Star className="text-tech" size={20} aria-hidden="true" />{" "}
              Certificações
            </h2>
            <ul className="space-y-3 text-sm text-text-secondary">
              {certifications.map((cert, index) => (
                <li key={index}>
                  • {cert.name} {cert.year && `- Certified ${cert.year}`}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </PageLayout>
  );
}
