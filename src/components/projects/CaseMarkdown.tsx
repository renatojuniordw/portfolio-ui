import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const isExternal = (href?: string) => /^https?:\/\//.test(href ?? "");

/**
 * Markdown dos cases (vem do cortex). Texto corrido herda a cor do contêiner;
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
        h3: ({ node, ...props }) => <h3 className="text-lg font-bold text-text" {...props} />,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        blockquote: ({ node, ...props }) => (
          <blockquote role="note" className="border-l-2 border-border pl-4 text-text-secondary" {...props} />
        ),
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        ul: ({ node, ...props }) => <ul className="list-disc list-inside space-y-1 text-sm" {...props} />,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        code: ({ node, ...props }) => (
          <code className="rounded bg-surface-1 px-1 py-0.5 font-mono text-[0.9em] text-text" {...props} />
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
