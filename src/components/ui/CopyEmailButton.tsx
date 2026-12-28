"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!copied && !failed) return;
    const timer = window.setTimeout(() => { setCopied(false); setFailed(false); }, 2000);
    return () => window.clearTimeout(timer);
  }, [copied, failed]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      setFailed(true);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface-1 px-4 py-2 text-sm font-medium text-text transition-colors hover:border-text"
      aria-label={copied ? "E-mail copiado" : `Copiar e-mail ${email}`}
    >
      {copied ? (
        <Check className="h-4 w-4 text-success" aria-hidden="true" />
      ) : (
        <Copy className="h-4 w-4 text-text-secondary" aria-hidden="true" />
      )}
      <span aria-live="polite">{failed ? "Não foi possível copiar" : copied ? "Copiado" : "Copiar e-mail"}</span>
    </button>
  );
}
