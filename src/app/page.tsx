import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { personJsonLd, websiteJsonLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedProjectsSection } from "@/components/home/FeaturedProjectsSection";
import { AboutSection } from "@/components/home/AboutSection";
import { ArticlesSection } from "@/components/home/ArticlesSection";
import { DifferentialsSection } from "@/components/home/DifferentialsSection";
import { GitHubSection } from "@/components/home/GitHubSection";
import { ToolsSection } from "@/components/home/ToolsSection";
import { ContactSection } from "@/components/home/ContactSection";
import { PROFILE, getYearsOfExperience } from "@/lib/constants";
import { getPostSummaries } from "@/lib/blog";
import { getHubEducation, getHubProfile } from "@/lib/hub/data";

export const revalidate = 300; // mesma janela do cache do hub (projetos e artigos)

export const generateMetadata = () =>
  buildMetadata({
    title: `${PROFILE.name} | Engenheiro de Software · IA Aplicada & Automação`,
    description: `Portfólio de ${PROFILE.name}, Engenheiro de Software com +${getYearsOfExperience()} anos de experiência. Atuação atual em IA aplicada à engenharia de software e automação — agentes, RAG, n8n — sobre uma base sólida de front-end (React, Angular, Next.js) e arquitetura (FIAP). Experiência no setor petrolífero, startups e produtos próprios.`,
    path: "/",
    keywords: [
      "Renato Bezerra", "Engenheiro de Software", "IA aplicada", "IA Generativa",
      "Automação com IA", "RAG", "Agentes de IA", "Arquitetura de Software",
      "Front-end", "React", "Angular", "Next.js",
      "Portfólio", "Recife", "Paulista", "PCD",
    ],
  });

export default async function Home() {
  const [posts, { educations }, profile] = await Promise.all([
    getPostSummaries(),
    getHubEducation(),
    getHubProfile(),
  ]);
  const recentPosts = posts.slice(0, 2);

  return (
    <div className="w-full bg-bg text-text relative transition-colors duration-300">
      <JsonLd data={personJsonLd(educations, profile?.summary)} />
      <JsonLd data={websiteJsonLd()} />

      <HeroSection />
      <FeaturedProjectsSection />
      <AboutSection />
      <DifferentialsSection />
      <ToolsSection
        footerSlot={
          <Suspense fallback={null}>
            <GitHubSection embedded />
          </Suspense>
        }
      />
      <ArticlesSection posts={recentPosts} />
      <ContactSection />
    </div>
  );
}
