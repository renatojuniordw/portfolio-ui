"use client";

import * as React from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ChatSource } from "@/lib/hub/types";
import { renderCitations } from "./TerminalPane";

interface ChatMarkdownProps {
  text: string;
  sources?: ChatSource[];
}

function withCitations(children: React.ReactNode, sources?: ChatSource[]): React.ReactNode {
  return React.Children.map(children, (child) =>
    typeof child === "string" ? renderCitations(child, sources) : child,
  );
}

function buildComponents(sources?: ChatSource[]): Components {
  const cite = (children?: React.ReactNode) => withCitations(children, sources);

  return {
    p: ({ children }) => <p className="my-2 leading-relaxed first:mt-0 last:mb-0">{cite(children)}</p>,
    h1: ({ children }) => (
      <h3 className="mt-3 mb-1.5 font-display text-sm font-semibold text-text first:mt-0">{cite(children)}</h3>
    ),
    h2: ({ children }) => (
      <h3 className="mt-3 mb-1.5 font-display text-sm font-semibold text-text first:mt-0">{cite(children)}</h3>
    ),
    h3: ({ children }) => (
      <h4 className="mt-2.5 mb-1 font-display text-[0.85rem] font-semibold text-text first:mt-0">{cite(children)}</h4>
    ),
    strong: ({ children }) => <strong className="font-semibold text-text">{cite(children)}</strong>,
    em: ({ children }) => <em className="italic">{cite(children)}</em>,
    ul: ({ children }) => <ul className="my-2 list-disc space-y-1 pl-5 first:mt-0 last:mb-0">{children}</ul>,
    ol: ({ children }) => <ol className="my-2 list-decimal space-y-1 pl-5 first:mt-0 last:mb-0">{children}</ol>,
    li: ({ children }) => <li className="leading-relaxed">{cite(children)}</li>,
    blockquote: ({ children }) => (
      <blockquote className="my-2 border-l-2 border-ia/60 pl-3 text-text-secondary italic first:mt-0 last:mb-0">
        {children}
      </blockquote>
    ),
    hr: () => <hr className="my-3 border-border" />,
    a: ({ href, children }) => {
      const safeHref = href && /^(https?:|mailto:|\/|#)/i.test(href) ? href : undefined;
      const isExternal = safeHref ? /^https?:/i.test(safeHref) : false;
      return (
        <a
          href={safeHref}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="font-medium text-ia underline decoration-ia/50 underline-offset-2 transition-colors hover:decoration-ia"
        >
          {children}
        </a>
      );
    },
    pre: ({ children }) => (
      <pre className="my-2 overflow-x-auto rounded-lg border border-border bg-surface-2 p-2.5 font-mono text-xs leading-relaxed text-text first:mt-0 last:mb-0">
        {children}
      </pre>
    ),
    code: ({ className, children, ...props }) => {
      const isBlock = Boolean(className);
      if (isBlock) {
        return (
          <code className={`font-mono text-xs ${className ?? ""}`} {...props}>
            {children}
          </code>
        );
      }
      return (
        <code
          className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[0.82em] text-text break-words"
          {...props}
        >
          {children}
        </code>
      );
    },
    table: ({ children }) => (
      <div className="my-2 overflow-x-auto rounded-lg border border-border first:mt-0 last:mb-0">
        <table className="w-full border-collapse text-xs">{children}</table>
      </div>
    ),
    th: ({ children }) => (
      <th className="border-b border-border bg-surface-2 px-2.5 py-1.5 text-left font-semibold text-text">
        {cite(children)}
      </th>
    ),
    td: ({ children }) => (
      <td className="border-b border-border/60 px-2.5 py-1.5 text-text-secondary last:border-b-0">{cite(children)}</td>
    ),
  };
}

export const ChatMarkdown = React.memo(function ChatMarkdown({ text, sources }: ChatMarkdownProps) {
  const components = React.useMemo(() => buildComponents(sources), [sources]);

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {text}
    </ReactMarkdown>
  );
});
