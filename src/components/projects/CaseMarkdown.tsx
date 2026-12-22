import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const isExternal = (href?: string) => /^https?:\/\//.test(href ?? "");

/**
 * Markdown dos cases (vem do cortex). Texto corrido herda a cor e o tamanho do contêiner;
 * links externos abrem em nova aba, internos (/projetos/...) seguem na mesma.
 */
export function CaseMarkdown({ children, inline = false }: { children: string; inline?: boolean }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        a: ({ node, href, children, ...props }) => (
          <a
            href={href}
            {...props}
            className="font-medium text-text underline underline-offset-4 hover:opacity-80"
            {...(isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {children}
            {isExternal(href) && <span className="sr-only"> (abre em nova aba)</span>}
          </a>
        ),
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        p: ({ node, ...props }) => (inline ? <>{props.children}</> : <p {...props} />),
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        h3: ({ node, ...props }) => (
          <h3 className="pt-2 font-display text-lg font-medium text-text" {...props} />
        ),
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        strong: ({ node, ...props }) => <strong className="font-semibold text-text" {...props} />,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        blockquote: ({ node, ...props }) => (
          <blockquote
            role="note"
            className="border-l-2 border-border pl-4 italic text-text-secondary"
            {...props}
          />
        ),
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        ul: ({ node, ...props }) => <ul className="list-disc space-y-1.5 pl-5" {...props} />,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        ol: ({ node, ...props }) => <ol className="list-decimal space-y-1.5 pl-5" {...props} />,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        li: ({ node, ...props }) => <li className="leading-relaxed" {...props} />,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        pre: ({ node, ...props }) => (
          <pre
            className="overflow-x-auto rounded-2xl border border-border bg-surface-1 p-4 font-mono text-sm leading-relaxed text-text"
            {...props}
          />
        ),
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        code: ({ node, ...props }) => (
          <code
            className="rounded-md border border-border bg-surface-1 px-1.5 py-0.5 font-mono text-[0.88em] text-text"
            {...props}
          />
        ),
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        table: ({ node, ...props }) => (
          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="w-full border-collapse text-sm" {...props} />
          </div>
        ),
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        th: ({ node, ...props }) => (
          <th className="bg-surface-1 px-4 py-2.5 text-left font-medium text-text" {...props} />
        ),
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        td: ({ node, ...props }) => (
          <td className="border-t border-border px-4 py-2.5 text-text-secondary" {...props} />
        ),
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        em: ({ node, ...props }) => <em className="italic" {...props} />,
      }}
    >
      {children}
    </ReactMarkdown>
  );
}

/** Texto de um card, com espaçamento entre parágrafos. */
export function CaseText({ children }: { children: string }): ReactNode {
  return (
    <div className="space-y-4">
      <CaseMarkdown>{children}</CaseMarkdown>
    </div>
  );
}
