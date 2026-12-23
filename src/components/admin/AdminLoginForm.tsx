"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

interface AdminLoginFormProps {
  action: string;
  totpEnabled: boolean;
  error?: string;
}

export function AdminLoginForm({ action, totpEnabled, error }: AdminLoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-bg text-text">
      <header className="flex items-center justify-between border-b border-border px-5 py-3 md:px-8">
        <div className="flex items-center gap-3">
          <span className="font-display text-lg font-bold tracking-tighter">
            RB<span className="text-tech">.</span>
          </span>
          <span className="h-4 w-px bg-border" aria-hidden="true" />
          <span className="font-mono text-xs uppercase tracking-widest text-muted">Ops Console</span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm text-text-secondary transition-colors hover:bg-surface-1 hover:text-text"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar ao site
          </Link>
          <ThemeToggle size={18} />
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-12">
        <div className="rounded-xl border border-border bg-surface-1 p-6 shadow-soft-1 sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-2 text-tech">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight">Acesso restrito</h1>
                <p className="text-sm text-text-secondary">Autenticação do painel operacional.</p>
              </div>
            </div>
          </div>

          <div className="mb-6 flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-2.5 py-1 text-text-secondary">
              <ShieldCheck className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              Sessão HMAC-SHA256
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-2.5 py-1 text-text-secondary">
              <KeyRound className={`h-3.5 w-3.5 ${totpEnabled ? "text-success" : "text-muted"}`} aria-hidden="true" />
              {totpEnabled ? "2FA TOTP ativo" : "1 fator (senha)"}
            </span>
          </div>

          <form
            method="post"
            action={action}
            onSubmit={() => setSubmitting(true)}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-muted"
              >
                Senha de acesso
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  maxLength={256}
                  autoFocus
                  aria-describedby={error ? "login-erro" : undefined}
                  className="min-h-11 w-full rounded-lg border border-border bg-bg pl-3.5 pr-12 text-sm text-text transition-colors focus:border-tech focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-muted transition-colors hover:text-text"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {totpEnabled && (
              <div>
                <label
                  htmlFor="totp"
                  className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-muted"
                >
                  Código 2FA (6 dígitos)
                </label>
                <input
                  id="totp"
                  name="totp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9\s]{6,8}"
                  autoComplete="one-time-code"
                  required
                  maxLength={8}
                  placeholder="000000"
                  aria-describedby={error ? "login-erro" : "totp-hint"}
                  className="min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 font-mono text-base tracking-[0.25em] text-text placeholder:tracking-[0.25em] placeholder:text-muted/60 transition-colors focus:border-tech focus:outline-none"
                />
                <p id="totp-hint" className="mt-1.5 text-xs text-muted">
                  Código temporário do seu aplicativo autenticador.
                </p>
              </div>
            )}

            {error && (
              <div
                id="login-erro"
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-11 w-full rounded-full bg-text px-5 text-sm font-medium text-bg transition-all hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Verificando..." : "Entrar no console"}
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-muted">
          Tentativas falhas são limitadas por IP e registradas em log de auditoria.
        </p>
      </div>
    </div>
  );
}
