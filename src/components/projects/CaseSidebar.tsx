import { ArrowRight, Code2, ExternalLink, Github, Globe, ListTree, type LucideIcon } from "lucide-react";
import { CaseMarkdown } from "@/components/projects/CaseMarkdown";
import { caseIcon } from "@/components/projects/case-icons";
import { Button } from "@/components/ui/button";
import { SocialLinkCard } from "@/components/ui/SocialLinkCard";
import type { HubCase } from "@/lib/hub/types";

const ACCENT_HOVER = {
  ia: "group-hover:bg-ia",
  tech: "group-hover:bg-tech",
  barraco: "group-hover:bg-barraco",
} as const;
const LINK_ICON: Record<string, LucideIcon> = { site: Globe, github: Github, external: ExternalLink };

/** Coluna lateral do case: índice, stack e cards extras. */
export function CaseSidebar({
  project,
  tocItems,
  iconClass,
}: {
  project: HubCase;
  tocItems: { id: string; label: string }[];
  iconClass: string;
}) {
  const { sidebarTitle, sidebar, cards, accent } = project;
  return (
    <>
      {/* Índice do case (desktop) */}
      {tocItems.length > 2 && (
        <nav
          aria-label="Seções deste case"
          className="hidden rounded-2xl border border-border bg-surface-1 p-6 lg:block"
        >
          <p className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted">
            <ListTree size={14} aria-hidden="true" />
            Neste case
          </p>
          <ol className="space-y-1.5 text-sm">
            {tocItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="block py-1 text-text-secondary transition-colors hover:text-text"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      {/* Tech Stack */}
      {sidebar.length > 0 && (
        <div className="rounded-2xl border border-border bg-surface-1 p-6">
          <h2 className="mb-5 flex items-center gap-2 font-display text-base font-medium text-text">
            <Code2 size={18} className={iconClass} aria-hidden="true" />
            {sidebarTitle}
          </h2>
          <dl className="divide-y divide-border/70 text-sm">
            {sidebar.map((tech) => (
              <div key={tech.label} className="py-2.5 first:pt-0 last:pb-0">
                <dt className="text-xs font-medium uppercase tracking-wider text-muted">
                  {tech.label}
                </dt>
                <dd className="mt-0.5 font-medium text-text">{tech.name}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* Extra Cards */}
      {cards.map((card) => {
        const Icon = caseIcon(card.icon);
        return (
          <div key={card.title} className="rounded-2xl border border-border bg-surface-1 p-6">
            <h2 className="mb-3 flex items-center gap-2 font-display text-base font-medium text-text">
              {Icon && <Icon size={18} className={iconClass} aria-hidden="true" />}
              {card.title}
            </h2>
            <div className="space-y-4 text-sm leading-relaxed text-text-secondary">
              {card.body && <CaseMarkdown>{card.body}</CaseMarkdown>}
              {card.link && (
                <Button variant="outline" size="sm" className="w-full rounded-full" asChild>
                  <a
                    href={card.link.href}
                    {...(/^https?:\/\//.test(card.link.href)
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    {card.link.label}<span className="sr-only"> (abre em nova aba)</span> <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </a>
                </Button>
              )}
              {card.links.length > 0 && (
                <nav aria-label={card.title} className="flex flex-col gap-3">
                  {card.links.map((link) => (
                    <SocialLinkCard
                      key={link.href}
                      href={link.href}
                      icon={LINK_ICON[link.kind] ?? ExternalLink}
                      label={link.label}
                      hoverAccentClass={ACCENT_HOVER[accent]}
                    />
                  ))}
                </nav>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
