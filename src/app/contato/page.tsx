import { SplitText } from "@/components/fx/SplitText";
import { SOCIALS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { IdeaForm } from "@/components/ui/IdeaForm";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { ArrowUpRight, Linkedin, Github } from "lucide-react";
import { cn } from "@/lib/utils";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";

export const generateMetadata = () =>
  buildMetadata({
    title: "Contato | Renato Bezerra, Engenheiro de Software",
    description:
      "Entre em contato com Renato Bezerra para projetos de engenharia de software: IA aplicada e automação, arquitetura e front-end (React, Angular, Next.js). Disponível via WhatsApp, LinkedIn ou email.",
    path: "/contato",
    keywords: [
      "Contato", "Renato Bezerra", "WhatsApp", "LinkedIn",
      "Contratação", "Freelance", "Consultoria IA",
    ],
  });

export default function ContactPage() {
  const breadcrumbs = [
    { name: "Home", item: "/" },
    { name: "Contato", item: "/contato" },
  ];

  const CONTACTS = [
    {
      name: "WhatsApp",
      icon: <WhatsAppIcon className="w-6 h-6" />,
      url: SOCIALS.personal.whatsapp,
      handle: "+55 (81) 98698-6332",
      primary: true,
    },
    {
      name: "LinkedIn",
      icon: <Linkedin aria-hidden="true" />,
      url: SOCIALS.personal.linkedin,
      handle: "in/renato-bezerra",
    },
    {
      name: "GitHub",
      icon: <Github aria-hidden="true" />,
      url: SOCIALS.personal.github,
      handle: "@renatojuniordw",
    },
  ];

  return (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto min-h-screen flex flex-col justify-center">
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
        {/* Coluna Esquerda: Texto */}
        <header className="text-left">
          <SplitText
            as="h1"
            text="Vamos Conversar?"
            className="text-5xl md:text-7xl font-display font-light tracking-tighter mb-6 text-text"
          />
          <p className="text-xl text-text-secondary font-light leading-relaxed max-w-md mb-8">
            Estou sempre aberto a novos projetos de{" "}
            <strong>IA aplicada</strong>, <strong>automação</strong>,{" "}
            <strong>arquitetura</strong> ou{" "}
            <strong>desenvolvimento front-end</strong>.
          </p>

          <div className="hidden lg:block pt-8 border-t border-border">
            <p className="text-sm text-muted uppercase tracking-widest mb-2">
              Localização
            </p>
            <p className="text-base text-text font-medium">
              Recife, PE — Atuação Global
            </p>
          </div>
        </header>

        {/* Coluna Direita: Cards de Contato */}
        <div className="flex flex-col gap-5">
          {CONTACTS.map((contact) => (
            <Card
              key={contact.name}
              className={cn(
                "group relative transition-all duration-300 hover:translate-x-1 border",
                contact.primary
                  ? "bg-text text-bg border-text hover:opacity-95"
                  : "bg-surface-1 border-border hover:border-text",
              )}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle
                  className={cn(
                    "text-sm font-medium uppercase tracking-wider",
                    contact.primary ? "text-bg/80" : "text-muted",
                  )}
                >
                  {contact.name}
                </CardTitle>
                <div className={contact.primary ? "text-bg" : "text-text"}>
                  {contact.icon}
                </div>
              </CardHeader>
              <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3">
                <div
                  className={cn(
                    "text-xl font-medium tracking-tight",
                    contact.primary ? "text-bg" : "text-text",
                  )}
                >
                  {contact.handle}
                </div>
                <a
                  href={contact.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "inline-flex min-h-11 w-max items-center justify-center gap-1.5 rounded-full px-5 text-sm font-medium transition-colors after:absolute after:inset-0 after:rounded-xl",
                    contact.primary
                      ? "bg-bg text-text group-hover:bg-surface-1"
                      : "border border-border bg-bg text-text group-hover:bg-text group-hover:text-bg",
                  )}
                >
                  {contact.primary ? "Iniciar Conversa" : "Conectar"}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">
                    {" "}no {contact.name} (abre em nova aba)
                  </span>
                </a>
              </CardContent>
            </Card>
          ))}

          <div className="mt-4 rounded-2xl border border-border bg-surface-1/60 p-5">
            <p className="text-xs font-medium uppercase tracking-widest text-muted mb-2">
              Ou envie um e-mail
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <a
                href={`mailto:${SOCIALS.personal.email}`}
                className="inline-flex min-h-11 items-center text-base sm:text-lg font-medium text-text hover:underline underline-offset-4 [overflow-wrap:anywhere]"
              >
                {SOCIALS.personal.email}
              </a>
              <CopyEmailButton email={SOCIALS.personal.email} />
            </div>
          </div>

          <IdeaForm />
        </div>
      </div>
    </div>
  );
}
