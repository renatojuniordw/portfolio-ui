import { ArrowUpRight } from "lucide-react";
import { SOCIALS } from "@/lib/constants";
import { MagneticButton } from "@/components/fx/MagneticButton";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

export function ContactSection() {
  return (
    <section
      id="contato"
      aria-labelledby="contato-heading"
      className="section-wrapper bg-bg"
    >
      <div className="max-w-6xl mx-auto">
        <div className="rounded-3xl border border-border bg-surface-1 px-6 py-14 sm:px-12 sm:py-20 text-center">
          <span className="section-label">Vamos trabalhar juntos?</span>
          <h2
            id="contato-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-display font-light tracking-tight text-text mb-6 text-balance"
          >
            Disponível para novos projetos
          </h2>
          <p className="text-lg sm:text-xl text-text-secondary font-light leading-relaxed mb-10 max-w-2xl mx-auto">
            Tem uma ideia ou projeto em mente? Entre em contato pelo WhatsApp para uma resposta rápida.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center gap-4">
            <MagneticButton
              as="a"
              href={SOCIALS.personal.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full min-h-12 items-center justify-center px-8 py-3.5 bg-text text-bg rounded-full font-medium text-base text-center hover:opacity-90 transition-opacity group"
            >
              <WhatsAppIcon className="w-5 h-5 mr-3 shrink-0" />
              Falar no WhatsApp
              <span className="sr-only"> (abre em nova aba)</span>
            </MagneticButton>

            <MagneticButton
              as="link"
              href="/contato"
              className="inline-flex max-w-full min-h-12 items-center justify-center gap-2 px-8 py-3.5 border border-border bg-bg text-text rounded-full font-medium text-base text-center hover:border-text transition-colors group"
            >
              Outras formas de contato
              <ArrowUpRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
              />
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
