"use client";

import { useEffect, useState } from "react";
import { Check, Link2 } from "lucide-react";

export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!copied && !failed) return;
    const timer = window.setTimeout(() => { setCopied(false); setFailed(false); }, 2000);
    return () => window.clearTimeout(timer);
  }, [copied, failed]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setFailed(true);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex min-h-11 items-center gap-2 px-4 rounded-xl bg-surface-2 border border-border text-text-secondary hover:text-text hover:border-text transition-colors text-sm"
      aria-label={copied ? "Link do artigo copiado" : "Copiar link do artigo"}
    >
      {copied ? (
        <Check aria-hidden="true" className="w-4 h-4 text-success" />
      ) : (
        <Link2 aria-hidden="true" className="w-4 h-4" />
      )}
      <span aria-live="polite">{failed ? "Não foi possível copiar" : copied ? "Link copiado" : "Copiar link"}</span>
    </button>
  );
}
