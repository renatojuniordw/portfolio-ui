"use client";

import { memo, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, Menu } from "lucide-react";
import { SOCIALS } from "@/lib/constants";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { CommandPaletteLoader } from "@/components/ui/CommandPaletteLoader";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { useActiveNavLink } from "@/hooks/useActiveNavLink";
import { cn } from "@/lib/utils";
import {
  CONTACT_NAV_ROUTE,
  DESKTOP_NAV_MIN_WIDTH,
  DESKTOP_RAIL_ROUTES,
  PRIMARY_NAV_ROUTES,
  SECONDARY_NAV_ROUTES,
} from "@/lib/navigation";

const ROTAS_SEM_CHROME = ["/links", "/treino"];

function Logo() {
  return (
    <span className="logo-intro flex items-center" aria-hidden="true">
      <span>R</span>
      <span>B</span>
      <span className="text-tech">.</span>
    </span>
  );
}

const Header = memo(function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuPathname, setMenuPathname] = useState(pathname);
  const { isActive } = useActiveNavLink();

  // Fecha o sheet quando a rota muda (inclusive voltar/avançar do navegador).
  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setIsMenuOpen(false);
  }

  // Fecha o sheet ao chegar à largura em que a navegação desktop aparece,
  // evitando um modal invisível bloqueando a página.
  useEffect(() => {
    if (!isMenuOpen) return;
    const query = window.matchMedia(`(min-width: ${DESKTOP_NAV_MIN_WIDTH}px)`);
    const close = () => {
      if (query.matches) setIsMenuOpen(false);
    };
    close();
    query.addEventListener("change", close);
    return () => query.removeEventListener("change", close);
  }, [isMenuOpen]);

  const contactActive = isActive(CONTACT_NAV_ROUTE.href);

  return (
    <>
      <header className="public-chrome site-header fixed top-0 left-0 right-0 z-50 border-b border-border/80 bg-bg/85 backdrop-blur-md transition-colors duration-300">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-2.5 md:px-8">
          <Link
            href="/"
            aria-label="RB. Renato Bezerra — página inicial"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center font-display text-xl font-bold tracking-tighter text-text transition-opacity hover:opacity-80"
          >
            <Logo />
          </Link>

          <div className="hidden lg:flex flex-1 items-center justify-end gap-3">
            <nav
              aria-label="Principal"
              className="flex flex-1 items-center justify-between gap-4"
            >
              <ul className="mx-auto flex items-center gap-0.5 rounded-full border border-border bg-surface-1/80 p-1">
                {DESKTOP_RAIL_ROUTES.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "inline-flex min-h-9 items-center rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-200",
                          active
                            ? "bg-bg text-text font-semibold shadow-soft-1 ring-1 ring-border/70"
                            : "text-text-secondary hover:bg-bg/60 hover:text-text",
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <Link
                href={CONTACT_NAV_ROUTE.href}
                aria-current={contactActive ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.98]",
                  contactActive
                    ? "bg-tech text-on-accent font-semibold ring-2 ring-tech/30 ring-offset-2 ring-offset-bg"
                    : "bg-text text-bg hover:opacity-90",
                )}
              >
                {CONTACT_NAV_ROUTE.label}
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <CommandPaletteLoader />
            <ThemeToggle size={19} />
            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-full border border-border bg-surface-1/80 text-text transition-colors hover:bg-surface-2 active:scale-[0.97]"
              aria-label="Abrir menu"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-nav"
              aria-haspopup="dialog"
            >
              <Menu size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <ModalDialog
        id="mobile-nav"
        open={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        sheetHandle
        title={
          <span className="flex items-center gap-2.5">
            <span aria-hidden="true" className="font-display text-xl font-bold tracking-tighter">
              RB<span className="text-tech">.</span>
            </span>
            <span
              aria-hidden="true"
              className="text-xs font-medium uppercase tracking-widest text-muted"
            >
              Navegação
            </span>
            <span className="sr-only">Menu de navegação</span>
          </span>
        }
        closeLabel="Fechar menu"
        headerClassName="px-5 py-2.5 border-border/80"
        className="m-0 mt-auto w-full max-w-none max-h-[88dvh] rounded-t-3xl border-0 border-t border-border bg-bg shadow-soft-2 open:flex flex-col sm:mx-auto sm:mb-4 sm:max-w-lg sm:rounded-3xl sm:border"
        style={{ "--dialog-from": "translateY(100%)" } as React.CSSProperties}
      >
        <nav
          aria-label="Principal (menu)"
          className="flex-1 overflow-y-auto px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        >
          <ul className="flex flex-col gap-1">
            {PRIMARY_NAV_ROUTES.map((item, index) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-12 items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 transition-colors duration-200",
                      active
                        ? "bg-surface-1 font-semibold text-text"
                        : "text-text-secondary hover:bg-surface-1/70 hover:text-text",
                    )}
                  >
                    <span className="flex items-center gap-3.5">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "font-mono text-xs tabular-nums",
                          active ? "text-tech" : "text-muted",
                        )}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="font-display text-lg tracking-tight">
                        {item.label}
                      </span>
                    </span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-tech"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 border-t border-border/80 pt-4">
            <p
              aria-hidden="true"
              className="mb-2.5 px-1 text-[11px] font-medium uppercase tracking-widest text-muted"
            >
              Perfil
            </p>
            <ul className="grid grid-cols-2 gap-2.5">
              {SECONDARY_NAV_ROUTES.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setIsMenuOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-12 items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition-colors duration-200",
                        active
                          ? "border-tech/40 bg-surface-1 font-semibold text-text"
                          : "border-border bg-surface-1/50 text-text-secondary hover:bg-surface-1 hover:text-text",
                      )}
                    >
                      <span>{item.label}</span>
                      {active && (
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 shrink-0 rounded-full bg-tech"
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-4">
            <Link
              href={CONTACT_NAV_ROUTE.href}
              onClick={() => setIsMenuOpen(false)}
              aria-current={contactActive ? "page" : undefined}
              className={cn(
                "flex min-h-12 w-full items-center justify-between rounded-2xl px-5 py-3.5 text-base font-medium transition-all duration-200 active:scale-[0.99]",
                contactActive
                  ? "bg-tech text-on-accent font-semibold"
                  : "bg-text text-bg hover:opacity-90",
              )}
            >
              <span>{CONTACT_NAV_ROUTE.label}</span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </nav>
      </ModalDialog>
    </>
  );
});

const FOOTER_LINKS = [
  { label: "Projetos", href: "/projetos" },
  { label: "Blog", href: "/blog" },
  { label: "Currículo", href: "/curriculo" },
  { label: "Contato", href: "/contato" },
  { label: "Privacidade", href: "/privacidade" },
] as const;

const Footer = memo(function Footer() {
  return (
    <footer className="public-chrome border-t border-border bg-surface-1 transition-colors duration-300">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 pt-12 pb-28 md:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-1.5">
            <Link
              href="/"
              aria-label="RB. Renato Bezerra — página inicial"
              className="inline-flex min-h-11 min-w-11 w-max items-center font-display text-xl font-bold tracking-tighter text-text transition-opacity hover:opacity-80"
            >
              RB<span className="text-tech">.</span>
            </Link>
            <span className="text-sm text-text-secondary">
              Engenheiro de Software · IA aplicada &amp; Automação
            </span>
          </div>

          <nav aria-label="Rodapé" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 min-w-11 items-center justify-center text-sm font-medium text-text-secondary transition-colors hover:text-text"
              >
                {item.label}
              </Link>
            ))}
            <a
              href={SOCIALS.personal.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-text-secondary transition-colors hover:text-text"
            >
              GitHub
              <ArrowUpRight size={14} aria-hidden="true" />
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
            <a
              href={SOCIALS.personal.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-text-secondary transition-colors hover:text-text"
            >
              LinkedIn
              <ArrowUpRight size={14} aria-hidden="true" />
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </nav>
        </div>

        <div className="flex flex-col-reverse items-start justify-between gap-4 border-t border-border/80 pt-6 text-sm text-text-secondary sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Renato Bezerra.</p>
          <a
            href="#main-content"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-text"
          >
            Voltar ao topo
            <ArrowUp size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
});

export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const mostrarChrome = !ROTAS_SEM_CHROME.includes(pathname);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-bg focus:text-text focus:border focus:border-border focus:rounded-lg focus:text-sm focus:font-medium focus:shadow-soft-2"
      >
        Pular para o conteúdo principal
      </a>
      {mostrarChrome && <Header />}
      <main id="main-content" tabIndex={-1} className="bg-bg text-text min-h-screen">
        {children}
      </main>
      {mostrarChrome && <Footer />}
    </>
  );
}
