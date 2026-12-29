import type { ReactNode } from "react";

type CaseStudyType = "challenge" | "solution" | "result";

const CASE_STYLES: Record<CaseStudyType, { container: string; label: string; step: string }> = {
  challenge: {
    container: "border-border border-l-danger bg-surface-1",
    label: "text-danger",
    step: "01",
  },
  solution: {
    container: "border-border border-l-tech bg-surface-1",
    label: "text-tech",
    step: "02",
  },
  result: {
    container: "border-success/30 border-l-success bg-success/[0.04]",
    label: "text-success",
    step: "03",
  },
};

const CASE_LABELS: Record<CaseStudyType, string> = {
  challenge: "Desafio",
  solution: "Solução",
  result: "Resultado",
};

interface CaseStudyBlockProps {
  type: CaseStudyType;
  children: ReactNode;
}

export function CaseStudyBlock({ type, children }: CaseStudyBlockProps) {
  const styles = CASE_STYLES[type];
  return (
    <div className={`rounded-2xl border border-l-[3px] p-6 ${styles.container}`}>
      <div className="mb-3 flex items-center gap-2.5">
        <span aria-hidden="true" className={`font-mono text-xs tabular-nums ${styles.label}`}>
          {styles.step}
        </span>
        <span aria-hidden="true" className="h-3 w-px bg-border" />
        <span className={`text-xs font-medium uppercase tracking-widest ${styles.label}`}>
          {CASE_LABELS[type]}
        </span>
      </div>
      <div className="space-y-3 text-base leading-relaxed text-text-secondary">{children}</div>
    </div>
  );
}
