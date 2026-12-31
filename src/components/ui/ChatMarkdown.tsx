"use client";

import * as React from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { safeHref as safeHrefFn } from "@/lib/safe-url";
import { Check, Copy } from "lucide-react";
import type { ChatSource } from "@/lib/hub/types";
import { sourceLabel } from "@/lib/chat/sources";

interface ChatMarkdownProps {
  text: string;
  sources?: ChatSource[];
  onCiteClick?: (n: number) => void;
}

function CodeBlock({ children }: { children?: React.ReactNode }) {
  const preRef = React.useRef<HTMLPreElement>(null);
  const [copied, setCopied] = React.useState(false);

  async function handleCopy() {
    const code = preRef.current?.textContent?.trimEnd() ?? "";
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard indisponível no contexto atual.
    }
  }

  return (
    <div className="group relative my-2 first:mt-0 last:mb-0">
      <button
        type="button"
        onClick={() => void handleCopy()}
        aria-label={copied ? "Código copiado" : "Copiar código"}
        title="Copiar código"
        className="absolute top-2 right-2 flex h-7 items-center gap-1 rounded-md border border-border bg-bg/90 px-2 text-[0.7rem] font-medium text-text-secondary transition-colors hover:bg-surface-1 hover:text-text"
      >
        {copied ? (
          <>
            <Check className="h-3 w-3 text-success" strokeWidth={2} aria-hidden="true" />
            <span className="text-success">Copiado</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
            <span>Copiar</span>
          </>
        )}
      </button>
      <pre
        ref={preRef}
        className="overflow-x-auto rounded-lg border border-border bg-surface-2 px-3 pt-9 pb-3 font-mono text-xs leading-relaxed text-text [&_code]:rounded-none [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-xs"
      >
        {children}
      </pre>
    </div>
  );
}

function renderInteractiveCitations(
  text: string,
  sources: ChatSource[] = [],
  onCiteClick?: (n: number) => void,
): React.ReactNode[] {
  return text.split(/((?:\[\d+\])+)/).map((part, i) => {
    if (i % 2 === 0) return part;
    const nums = [...part.matchAll(/\d+/g)].map((m) => Number(m[0]));
    const matched = nums
      .map((n) => sources.find((s) => s.n === n))
      .filter((s): s is ChatSource => Boolean(s));
    const title = matched.map((s) => `[${s.n}] ${sourceLabel(s)}`).join("\n");

    if (!onCiteClick) {
      return (
        <sup key={i} title={title || undefined} className="ml-0.5 text-[0.7em] font-semibold text-ia">
          {nums.join(",")}
        </sup>
      );
    }

    return (
      <sup key={i} title={title || undefined} className="ml-0.5 inline-flex items-center gap-0.5 align-super">
        {nums.map((n, idx) => {
          const src = sources.find((s) => s.n === n);
          const label = src ? `Ver fonte ${n}: ${sourceLabel(src)}` : `Ver fonte ${n}`;
          return (
            <React.Fragment key={n}>
              {idx > 0 && <span className="text-[0.7em] text-ia">,</span>}
              <button
                type="button"
                onClick={() => onCiteClick(n)}
                aria-label={label}
                title={src ? `[${n}] ${sourceLabel(src)}` : undefined}
                className="inline-flex h-4 min-w-4 items-center justify-center rounded bg-ia/12 px-1 font-mono text-[0.65rem] font-semibold text-ia transition-colors hover:bg-ia/25"
              >
                {n}
              </button>
            </React.Fragment>
          );
        })}
      </sup>
    );
  });
}

function withCitations(
  children: React.ReactNode,
  sources?: ChatSource[],
  onCiteClick?: (n: number) => void,
): React.ReactNode {
  return React.Children.map(children, (child) =>
    typeof child === "string" ? renderInteractiveCitations(child, sources, onCiteClick) : child,
  );
}

function buildComponents(sources?: ChatSource[], onCiteClick?: (n: number) => void): Components {
  const cite = (children?: React.ReactNode) => withCitations(children, sources, onCiteClick);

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
      const safeHref = safeHrefFn(href);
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
    pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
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

export const ChatMarkdown = React.memo(function ChatMarkdown({ text, sources, onCiteClick }: ChatMarkdownProps) {
  const components = React.useMemo(() => buildComponents(sources, onCiteClick), [sources, onCiteClick]);

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {text}
    </ReactMarkdown>
  );
});
