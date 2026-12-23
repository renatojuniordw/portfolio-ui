"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Check,
  Copy,
  Database,
  DollarSign,
  Download,
  Lightbulb,
  LogOut,
  MessageSquare,
  RefreshCw,
  Search,
  ServerCog,
  ShieldAlert,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { AdminSecurityPosture } from "@/lib/admin-session";
import type { HubHealthData, HubIdea, HubMetrics, ResponseSummary } from "@/lib/hub/types";
import { cn } from "@/lib/utils";

const WINDOWS = [
  [6, "6h"],
  [24, "24h"],
  [168, "7d"],
  [720, "30d"],
] as const;

const IDEA_STATUS_OPTIONS = [
  { value: "new", label: "Nova" },
  { value: "reviewed", label: "Revisada" },
  { value: "planned", label: "Planejada" },
  { value: "done", label: "Concluída" },
  { value: "archived", label: "Arquivada" },
] as const;

type TabId = "overview" | "responses" | "ideas";

interface AdminDashboardProps {
  basePath: string;
  hours: number;
  loadedAtIso: string;
  metrics: HubMetrics | null;
  responses: ResponseSummary[];
  ideas: HubIdea[];
  health: HubHealthData | null;
  security: AdminSecurityPosture;
}

const usd = (n: number) => `US$ ${n.toFixed(4)}`;
const ms = (n: number) => `${Math.round(n)} ms`;
const when = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

const timeOnly = (iso: string) =>
  new Date(iso).toLocaleTimeString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

function statusTone(status: string): string {
  const s = status.toLowerCase();
  if (s === "ok" || s === "success" || s === "done") return "border-success/30 bg-success/10 text-success";
  if (s === "error" || s === "failed") return "border-danger/30 bg-danger/10 text-danger";
  if (s === "refused" || s === "blocked" || s === "archived") return "border-border bg-surface-2 text-muted";
  return "border-tech/30 bg-tech/10 text-tech";
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value == null ? "" : String(value);
  // Neutraliza CSV injection em planilhas caso texto público comece com =, +, - ou @.
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function downloadCsv(filename: string, headers: string[], rows: (string | number | null | undefined)[][]) {
  const csv = [headers.map(escapeCsvCell).join(","), ...rows.map((r) => r.map(escapeCsvCell).join(","))].join("\n");
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminDashboard({
  basePath,
  hours,
  loadedAtIso,
  metrics,
  responses,
  ideas: initialIdeas,
  health,
  security,
}: AdminDashboardProps) {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  // Filtros de respostas
  const [responseQuery, setResponseQuery] = useState("");
  const [responseKind, setResponseKind] = useState("all");
  const [responseStatus, setResponseStatus] = useState("all");
  const [responseFeedback, setResponseFeedback] = useState("all");
  const [selectedResponse, setSelectedResponse] = useState<ResponseSummary | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Gestão e filtros de ideias
  const [ideas, setIdeas] = useState<HubIdea[]>(initialIdeas);
  const [ideaQuery, setIdeaQuery] = useState("");
  const [ideaStatusFilter, setIdeaStatusFilter] = useState("all");
  const [updatingIdeaId, setUpdatingIdeaId] = useState<string | null>(null);
  const [ideaFeedback, setIdeaFeedback] = useState<{ type: "ok" | "error"; message: string } | null>(null);

  const totalResponses = metrics?.byKind.reduce((s, k) => s + k.count, 0) ?? 0;
  const totalErrors = metrics?.byKind.reduce((s, k) => s + k.errors, 0) ?? 0;
  const totalRefused = metrics?.byKind.reduce((s, k) => s + k.refused, 0) ?? 0;
  const totalCost = metrics?.byKind.reduce((s, k) => s + k.costUsd, 0) ?? 0;
  const errorRate = totalResponses > 0 ? ((totalErrors / totalResponses) * 100).toFixed(1) : "0.0";
  const budget = metrics?.budget;
  const budgetUsed = Math.min(100, Math.round((budget?.usedFraction ?? 0) * 100));
  const maxKindCost = Math.max(...(metrics?.byKind.map((k) => k.costUsd) ?? [0]), 0.0001);

  const availableKinds = useMemo(
    () => Array.from(new Set(responses.map((r) => r.kind))).sort(),
    [responses],
  );

  const filteredResponses = useMemo(() => {
    const q = responseQuery.trim().toLowerCase();
    return responses.filter((r) => {
      if (responseKind !== "all" && r.kind !== responseKind) return false;
      if (responseStatus !== "all" && r.status.toLowerCase() !== responseStatus) return false;
      if (responseFeedback === "up" && r.feedback !== 1) return false;
      if (responseFeedback === "down" && r.feedback !== -1) return false;
      if (responseFeedback === "none" && r.feedback !== null) return false;
      if (q && !r.question.toLowerCase().includes(q) && !r.traceId.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [responses, responseQuery, responseKind, responseStatus, responseFeedback]);

  const filteredIdeas = useMemo(() => {
    const q = ideaQuery.trim().toLowerCase();
    return ideas.filter((i) => {
      if (ideaStatusFilter !== "all" && i.status.toLowerCase() !== ideaStatusFilter) return false;
      if (q && !i.text.toLowerCase().includes(q) && !i.id.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [ideas, ideaQuery, ideaStatusFilter]);

  const newIdeasCount = useMemo(
    () => ideas.filter((i) => i.status.toLowerCase() === "new").length,
    [ideas],
  );

  const securityWarnings = useMemo(() => {
    const warnings: string[] = [];
    if (!security.totpEnabled) warnings.push("2FA TOTP (ADMIN_TOTP_SECRET)");
    if (!security.passwordSeparated) warnings.push("Senha separada (ADMIN_PASSWORD_HASH)");
    if (!security.customPath) warnings.push("Rota customizada (ADMIN_PATH)");
    if (!security.dedicatedSessionSecret) warnings.push("Segredo de sessão (ADMIN_SESSION_SECRET)");
    return warnings;
  }, [security]);

  async function copyText(id: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard indisponível
    }
  }

  async function handleIdeaStatusChange(id: string, nextStatus: string) {
    const previous = ideas;
    setUpdatingIdeaId(id);
    setIdeaFeedback(null);
    setIdeas((curr) => curr.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)));

    try {
      const res = await fetch(`${basePath}/ideas`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      const payload = (await res.json().catch(() => null)) as
        | { success: true; data?: HubIdea }
        | { success: false; error?: { message?: string } }
        | null;

      if (!res.ok || !payload || !payload.success) {
        setIdeas(previous);
        setIdeaFeedback({
          type: "error",
          message:
            (payload && !payload.success && payload.error?.message) ||
            "Não foi possível atualizar o status agora.",
        });
      } else {
        setIdeaFeedback({ type: "ok", message: `Status da ideia atualizado para "${nextStatus}".` });
      }
    } catch {
      setIdeas(previous);
      setIdeaFeedback({ type: "error", message: "Erro de rede ao atualizar status." });
    } finally {
      setUpdatingIdeaId(null);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-bg text-text">
      {/* Topbar dedicada do console */}
      <header className="sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-bold tracking-tighter">
              RB<span className="text-tech">.</span>
            </span>
            <span className="h-4 w-px bg-border" aria-hidden="true" />
            <span className="font-mono text-xs font-medium uppercase tracking-widest text-muted">
              Ops Console
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                health?.status === "ok"
                  ? "border-success/30 bg-success/10 text-success"
                  : "border-danger/30 bg-danger/10 text-danger",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  health?.status === "ok" ? "bg-success" : "bg-danger",
                )}
              />
              {health ? (health.status === "ok" ? `Cortex v${health.version}` : "Degradado") : "Offline"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <nav
              aria-label="Janela de tempo"
              className="inline-flex items-center rounded-lg border border-border bg-surface-1 p-0.5"
            >
              {WINDOWS.map(([h, label]) => (
                <Link
                  key={h}
                  href={`${basePath}?hours=${h}`}
                  aria-current={h === hours ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-9 items-center rounded-md px-3 font-mono text-xs font-medium transition-colors",
                    h === hours
                      ? "bg-text text-bg"
                      : "text-text-secondary hover:text-text",
                  )}
                >
                  {label}
                </Link>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => startRefresh(() => router.refresh())}
              disabled={isRefreshing}
              title={`Última atualização às ${timeOnly(loadedAtIso)}`}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-surface-1 px-3 text-xs font-medium text-text transition-colors hover:bg-surface-2 disabled:opacity-60"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")} aria-hidden="true" />
              <span className="hidden sm:inline">{isRefreshing ? "Atualizando..." : timeOnly(loadedAtIso)}</span>
            </button>

            <ThemeToggle size={17} />

            <Link
              href="/"
              className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-1 hover:text-text"
            >
              Site
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <form method="post" action={`${basePath}/logout`}>
              <button
                type="submit"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium text-text transition-colors hover:border-danger/40 hover:bg-danger/10 hover:text-danger"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        {/* Faixa de postura de segurança */}
        <section
          aria-label="Postura de segurança"
          className={cn(
            "mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs",
            securityWarnings.length === 0
              ? "border-success/30 bg-success/5"
              : "border-border bg-surface-1",
          )}
        >
          <div className="flex items-center gap-2">
            {securityWarnings.length === 0 ? (
              <>
                <ShieldCheck className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                <span className="font-medium text-success">Endurecimento completo ativo</span>
                <span className="text-text-secondary">
                  · 2FA TOTP, senha separada, rota customizada e segredo dedicado configurados.
                </span>
              </>
            ) : (
              <>
                <ShieldAlert className="h-4 w-4 shrink-0 text-tech" aria-hidden="true" />
                <span className="font-medium text-text">Proteções opcionais pendentes:</span>
                <span className="text-text-secondary">{securityWarnings.join(" · ")}</span>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={cn("rounded-md border px-2 py-0.5 font-mono", security.totpEnabled ? "border-success/30 text-success" : "border-border text-muted")}>
              2FA:{security.totpEnabled ? "ON" : "OFF"}
            </span>
            <span className={cn("rounded-md border px-2 py-0.5 font-mono", security.customPath ? "border-success/30 text-success" : "border-border text-muted")}>
              PATH:{security.customPath ? "CUSTOM" : "DEFAULT"}
            </span>
            <span className={cn("rounded-md border px-2 py-0.5 font-mono", security.allowedHostsConfigured ? "border-success/30 text-success" : "border-border text-muted")}>
              HOST-ALLOW:{security.allowedHostsConfigured ? "ON" : "AUTO"}
            </span>
          </div>
        </section>

        {!metrics ? (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-danger/30 bg-danger/5 p-5 text-sm text-text"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
            <div>
              <p className="font-medium text-danger">Hub indisponível ou chave de API recusada</p>
              <p className="mt-1 text-text-secondary">
                Verifique se <code className="font-mono text-xs">HUB_API_URL</code> está acessível e se{" "}
                <code className="font-mono text-xs">ADMIN_API_KEY</code> coincide com a configurada no Cortex.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Faixa de KPIs operacionais */}
            <section aria-label="Resumo operacional" className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-border bg-surface-1 p-4">
                <div className="mb-2 flex items-center justify-between text-xs font-medium uppercase tracking-widest text-muted">
                  <span className="flex items-center gap-1.5">
                    <ServerCog className="h-3.5 w-3.5" aria-hidden="true" />
                    Infraestrutura
                  </span>
                  {health && <span className="font-mono text-[11px]">v{health.version}</span>}
                </div>
                <div
                  className={cn(
                    "font-display text-2xl font-bold",
                    health?.status === "ok" ? "text-success" : "text-danger",
                  )}
                >
                  {health ? (health.status === "ok" ? "Saudável" : "Degradado") : "Sem resposta"}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono",
                      health?.checks.db ? "border-success/30 text-success" : "border-danger/30 text-danger",
                    )}
                  >
                    <Database className="h-3 w-3" aria-hidden="true" />
                    DB:{health?.checks.db ? "OK" : "ERR"}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono",
                      health?.checks.redis ? "border-success/30 text-success" : "border-danger/30 text-danger",
                    )}
                  >
                    <Activity className="h-3 w-3" aria-hidden="true" />
                    REDIS:{health?.checks.redis ? "OK" : "ERR"}
                  </span>
                  {health?.data.embeddedChunks != null && (
                    <span className="font-mono text-text-secondary tabular-nums">
                      {health.data.embeddedChunks} chunks
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface-1 p-4">
                <div className="mb-2 flex items-center justify-between text-xs font-medium uppercase tracking-widest text-muted">
                  <span className="flex items-center gap-1.5">
                    <DollarSign className="h-3.5 w-3.5" aria-hidden="true" />
                    Orçamento (dia)
                  </span>
                  {budget?.alert && (
                    <span className="rounded-md border border-danger/30 bg-danger/10 px-1.5 py-0.5 font-mono text-[10px] text-danger">
                      {budget.alert === "over" ? "ESTOURADO" : "ALERTA"}
                    </span>
                  )}
                </div>
                <div
                  className={cn(
                    "font-display text-2xl font-bold tabular-nums",
                    budget?.alert === "over" && "text-danger",
                  )}
                >
                  {usd(budget?.spentUsd ?? 0)}
                </div>
                <div className="mt-2 text-xs text-text-secondary">
                  {budget?.limitUsd != null ? (
                    <>
                      <div
                        role="progressbar"
                        aria-label="Orçamento diário usado"
                        aria-valuenow={budgetUsed}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="mb-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2"
                      >
                        <div
                          className={cn("h-full transition-all", budget.alert ? "bg-danger" : "bg-success")}
                          style={{ width: `${budgetUsed}%` }}
                        />
                      </div>
                      <span className="tabular-nums">
                        {budgetUsed}% de {usd(budget.limitUsd)}
                      </span>
                    </>
                  ) : (
                    "Sem teto diário configurado"
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface-1 p-4">
                <div className="mb-2 flex items-center justify-between text-xs font-medium uppercase tracking-widest text-muted">
                  <span className="flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    Respostas ({hours}h)
                  </span>
                  <span className="font-mono text-[11px] tabular-nums">{usd(totalCost)}</span>
                </div>
                <div className="font-display text-2xl font-bold tabular-nums">{totalResponses}</div>
                <div className="mt-2 flex items-center gap-2 text-xs text-text-secondary tabular-nums">
                  <span className={cn(totalErrors > 0 && "font-medium text-danger")}>
                    {totalErrors} erros ({errorRate}%)
                  </span>
                  <span>·</span>
                  <span>{totalRefused} recusas</span>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface-1 p-4">
                <div className="mb-2 flex items-center justify-between text-xs font-medium uppercase tracking-widest text-muted">
                  <span className="flex items-center gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                    Ideias
                  </span>
                  <span className="font-mono text-[11px] tabular-nums">últimas 30</span>
                </div>
                <div className="font-display text-2xl font-bold tabular-nums">{ideas.length}</div>
                <div className="mt-2 text-xs text-text-secondary tabular-nums">
                  {newIdeasCount} novas · {Math.max(0, ideas.length - newIdeasCount)} triadas
                </div>
              </div>
            </section>

            {/* Navegação por abas */}
            <div
              role="tablist"
              aria-label="Seções do painel"
              className="mb-5 flex flex-wrap gap-1 border-b border-border"
            >
              {(
                [
                  { id: "overview", label: "Métricas por tipo", count: metrics.byKind.length, icon: BarChart3 },
                  { id: "responses", label: "Respostas recentes", count: responses.length, icon: MessageSquare },
                  { id: "ideas", label: "Ideias recebidas", count: ideas.length, icon: Lightbulb },
                ] as const
              ).map(({ id, label, count, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    role="tab"
                    type="button"
                    id={`tab-${id}`}
                    aria-selected={active}
                    aria-controls={`panel-${id}`}
                    onClick={() => setActiveTab(id)}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-2 border-b-2 px-4 text-sm font-medium transition-colors",
                      active
                        ? "border-tech text-text"
                        : "border-transparent text-text-secondary hover:text-text",
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{label}</span>
                    <span className="rounded-full bg-surface-1 px-2 py-0.5 font-mono text-xs text-muted tabular-nums">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* ABA 1: Métricas */}
            {activeTab === "overview" && (
              <section
                id="panel-overview"
                role="tabpanel"
                aria-labelledby="tab-overview"
                className="rounded-xl border border-border bg-surface-1"
              >
                {metrics.byKind.length === 0 ? (
                  <div className="p-8 text-center text-sm text-text-secondary">
                    Nenhuma resposta registrada na janela de {hours}h.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-border bg-surface-2/60">
                        <tr>
                          {["Tipo", "Respostas", "Erros", "Recusas", "p50", "p95", "Custo", "Tokens médios"].map(
                            (col) => (
                              <th
                                key={col}
                                scope="col"
                                className="px-4 py-3 text-xs font-medium uppercase tracking-widest text-muted whitespace-nowrap"
                              >
                                {col}
                              </th>
                            ),
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border tabular-nums">
                        {metrics.byKind.map((k) => {
                          const share = Math.round((k.costUsd / maxKindCost) * 100);
                          return (
                            <tr key={k.kind} className="transition-colors hover:bg-surface-2/40">
                              <th scope="row" className="px-4 py-3.5 font-mono text-xs font-semibold text-text">
                                {k.kind}
                              </th>
                              <td className="px-4 py-3.5 font-medium">{k.count}</td>
                              <td className={cn("px-4 py-3.5", k.errors > 0 && "font-semibold text-danger")}>
                                {k.errors}
                              </td>
                              <td className="px-4 py-3.5 text-text-secondary">{k.refused}</td>
                              <td className="px-4 py-3.5 font-mono text-xs">{ms(k.latencyP50Ms)}</td>
                              <td className="px-4 py-3.5 font-mono text-xs">{ms(k.latencyP95Ms)}</td>
                              <td className="px-4 py-3.5">
                                <div className="font-mono text-xs">{usd(k.costUsd)}</div>
                                <div className="mt-1 h-1 w-20 overflow-hidden rounded-full bg-surface-2">
                                  <div className="h-full bg-tech" style={{ width: `${share}%` }} />
                                </div>
                              </td>
                              <td className="px-4 py-3.5 font-mono text-xs text-text-secondary">{k.avgTokens}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* ABA 2: Respostas Recentes */}
            {activeTab === "responses" && (
              <section id="panel-responses" role="tabpanel" aria-labelledby="tab-responses" className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface-1 p-3">
                  <div className="relative min-w-[200px] flex-1">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={responseQuery}
                      onChange={(e) => setResponseQuery(e.target.value)}
                      placeholder="Buscar por pergunta ou traceId..."
                      aria-label="Buscar respostas"
                      className="min-h-10 w-full rounded-lg border border-border bg-bg pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-tech focus:outline-none"
                    />
                  </div>

                  <select
                    value={responseKind}
                    onChange={(e) => setResponseKind(e.target.value)}
                    aria-label="Filtrar por tipo"
                    className="min-h-10 rounded-lg border border-border bg-bg px-3 text-xs font-medium text-text"
                  >
                    <option value="all">Todos os tipos</option>
                    {availableKinds.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>

                  <select
                    value={responseStatus}
                    onChange={(e) => setResponseStatus(e.target.value)}
                    aria-label="Filtrar por status"
                    className="min-h-10 rounded-lg border border-border bg-bg px-3 text-xs font-medium text-text"
                  >
                    <option value="all">Todos os status</option>
                    <option value="ok">ok</option>
                    <option value="error">error</option>
                    <option value="refused">refused</option>
                  </select>

                  <select
                    value={responseFeedback}
                    onChange={(e) => setResponseFeedback(e.target.value)}
                    aria-label="Filtrar por feedback"
                    className="min-h-10 rounded-lg border border-border bg-bg px-3 text-xs font-medium text-text"
                  >
                    <option value="all">Qualquer feedback</option>
                    <option value="up">Positivo</option>
                    <option value="down">Negativo</option>
                    <option value="none">Sem feedback</option>
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        `cortex-responses-${hours}h.csv`,
                        ["createdAt", "traceId", "kind", "status", "question", "latencyMs", "costUsd", "feedback"],
                        filteredResponses.map((r) => [
                          r.createdAt,
                          r.traceId,
                          r.kind,
                          r.status,
                          r.question,
                          r.latencyMs,
                          r.costUsd,
                          r.feedback,
                        ]),
                      )
                    }
                    disabled={filteredResponses.length === 0}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-bg px-3 text-xs font-medium text-text transition-colors hover:bg-surface-2 disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    CSV
                  </button>
                </div>

                {filteredResponses.length === 0 ? (
                  <div className="rounded-xl border border-border bg-surface-1 p-8 text-center text-sm text-text-secondary">
                    Nenhuma resposta encontrada para os filtros aplicados.
                  </div>
                ) : (
                  <>
                    {/* Desktop: tabela clicável */}
                    <div className="hidden overflow-x-auto rounded-xl border border-border bg-surface-1 md:block">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-border bg-surface-2/60">
                          <tr>
                            {["Quando", "Tipo", "Status", "Pergunta", "Latência", "Custo", "Feedback", ""].map((h) => (
                              <th
                                key={h}
                                scope="col"
                                className="px-4 py-3 text-xs font-medium uppercase tracking-widest text-muted whitespace-nowrap"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border tabular-nums">
                          {filteredResponses.map((r) => (
                            <tr key={r.traceId} className="align-middle transition-colors hover:bg-surface-2/50">
                              <td className="px-4 py-3 font-mono text-xs text-text-secondary whitespace-nowrap">
                                {when(r.createdAt)}
                              </td>
                              <td className="px-4 py-3 font-mono text-xs">{r.kind}</td>
                              <td className="px-4 py-3">
                                <span
                                  className={cn(
                                    "inline-flex rounded-md border px-2 py-0.5 font-mono text-xs",
                                    statusTone(r.status),
                                  )}
                                >
                                  {r.status}
                                </span>
                              </td>
                              <td className="max-w-md px-4 py-3">
                                <p className="line-clamp-2 text-sm text-text">{r.question}</p>
                              </td>
                              <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">{ms(r.latencyMs)}</td>
                              <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">{usd(r.costUsd)}</td>
                              <td className="px-4 py-3">
                                {r.feedback === 1 ? (
                                  <span className="inline-flex items-center gap-1 text-xs text-success" aria-label="Positivo">
                                    <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                                  </span>
                                ) : r.feedback === -1 ? (
                                  <span className="inline-flex items-center gap-1 text-xs text-danger" aria-label="Negativo">
                                    <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                                  </span>
                                ) : (
                                  <span className="text-xs text-muted">—</span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => setSelectedResponse(r)}
                                  className="inline-flex min-h-9 items-center rounded-lg border border-border bg-bg px-3 text-xs font-medium text-text transition-colors hover:border-tech hover:text-tech"
                                >
                                  Inspecionar
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile: cards legíveis sem scroll horizontal */}
                    <ul className="space-y-3 md:hidden">
                      {filteredResponses.map((r) => (
                        <li key={r.traceId} className="rounded-xl border border-border bg-surface-1 p-4">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={cn(
                                  "rounded-md border px-2 py-0.5 font-mono",
                                  statusTone(r.status),
                                )}
                              >
                                {r.status}
                              </span>
                              <span className="font-mono text-muted">{r.kind}</span>
                            </div>
                            <time dateTime={r.createdAt} className="font-mono text-muted">
                              {when(r.createdAt)}
                            </time>
                          </div>
                          <p className="mb-3 text-sm text-text [overflow-wrap:anywhere]">{r.question}</p>
                          <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
                            <div className="flex items-center gap-3 font-mono text-text-secondary tabular-nums">
                              <span>{ms(r.latencyMs)}</span>
                              <span>{usd(r.costUsd)}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedResponse(r)}
                              className="inline-flex min-h-9 items-center rounded-lg border border-border bg-bg px-3 font-medium text-text"
                            >
                              Detalhes
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            )}

            {/* ABA 3: Ideias */}
            {activeTab === "ideas" && (
              <section id="panel-ideas" role="tabpanel" aria-labelledby="tab-ideas" className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface-1 p-3">
                  <div className="relative min-w-[200px] flex-1">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={ideaQuery}
                      onChange={(e) => setIdeaQuery(e.target.value)}
                      placeholder="Buscar nas ideias recebidas..."
                      aria-label="Buscar ideias"
                      className="min-h-10 w-full rounded-lg border border-border bg-bg pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-tech focus:outline-none"
                    />
                  </div>

                  <select
                    value={ideaStatusFilter}
                    onChange={(e) => setIdeaStatusFilter(e.target.value)}
                    aria-label="Filtrar ideias por status"
                    className="min-h-10 rounded-lg border border-border bg-bg px-3 text-xs font-medium text-text"
                  >
                    <option value="all">Todos os status</option>
                    {IDEA_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        "cortex-ideas.csv",
                        ["id", "createdAt", "status", "duplicateOf", "text"],
                        filteredIdeas.map((i) => [i.id, i.createdAt, i.status, i.duplicateOf, i.text]),
                      )
                    }
                    disabled={filteredIdeas.length === 0}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-bg px-3 text-xs font-medium text-text transition-colors hover:bg-surface-2 disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    CSV
                  </button>
                </div>

                {ideaFeedback && (
                  <div
                    role="status"
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs",
                      ideaFeedback.type === "ok"
                        ? "border-success/30 bg-success/10 text-success"
                        : "border-danger/30 bg-danger/10 text-danger",
                    )}
                  >
                    <span>{ideaFeedback.message}</span>
                    <button
                      type="button"
                      onClick={() => setIdeaFeedback(null)}
                      aria-label="Fechar aviso"
                      className="rounded p-1 hover:bg-bg/40"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {filteredIdeas.length === 0 ? (
                  <div className="rounded-xl border border-border bg-surface-1 p-8 text-center text-sm text-text-secondary">
                    Nenhuma ideia encontrada.
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {filteredIdeas.map((idea) => (
                      <li
                        key={idea.id}
                        className="rounded-xl border border-border bg-surface-1 p-4 transition-colors hover:border-border/80"
                      >
                        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <time dateTime={idea.createdAt} className="font-mono text-muted">
                              {when(idea.createdAt)}
                            </time>
                            <span
                              className={cn(
                                "rounded-md border px-2 py-0.5 font-mono",
                                statusTone(idea.status),
                              )}
                            >
                              {idea.status}
                            </span>
                            {idea.duplicateOf && (
                              <span className="rounded-md border border-border bg-surface-2 px-2 py-0.5 font-mono text-muted">
                                duplicata de {idea.duplicateOf}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <label htmlFor={`idea-status-${idea.id}`} className="sr-only">
                              Alterar status da ideia
                            </label>
                            <select
                              id={`idea-status-${idea.id}`}
                              value={idea.status}
                              disabled={updatingIdeaId === idea.id}
                              onChange={(e) => handleIdeaStatusChange(idea.id, e.target.value)}
                              className="min-h-9 rounded-lg border border-border bg-bg px-2.5 text-xs font-medium text-text disabled:opacity-50"
                            >
                              {!IDEA_STATUS_OPTIONS.some((o) => o.value === idea.status) && (
                                <option value={idea.status}>{idea.status}</option>
                              )}
                              {IDEA_STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Texto enviado pelo público: React escapa; nunca renderizar como HTML. */}
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-text [overflow-wrap:anywhere]">
                          {idea.text}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </>
        )}
      </div>

      {/* Modal de inspeção completa de resposta */}
      <ModalDialog
        open={selectedResponse !== null}
        onClose={() => setSelectedResponse(null)}
        title={
          <span className="flex items-center gap-2 font-mono text-xs">
            <span>Trace</span>
            {selectedResponse && (
              <span className={cn("rounded border px-1.5 py-0.5", statusTone(selectedResponse.status))}>
                {selectedResponse.status}
              </span>
            )}
          </span>
        }
        closeLabel="Fechar detalhes"
        className="m-auto w-[min(92vw,40rem)] rounded-2xl border border-border bg-bg shadow-soft-2"
      >
        {selectedResponse && (
          <div className="space-y-4 p-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface-1 px-3 py-2 font-mono text-xs">
              <span className="truncate text-text-secondary">{selectedResponse.traceId}</span>
              <button
                type="button"
                onClick={() => copyText(selectedResponse.traceId, selectedResponse.traceId)}
                className="inline-flex min-h-8 items-center gap-1 rounded-md border border-border bg-bg px-2.5 text-xs font-medium text-text hover:bg-surface-2"
              >
                {copiedId === selectedResponse.traceId ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copiar ID
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-border bg-surface-1 p-2.5">
                <div className="text-[11px] uppercase tracking-wider text-muted">Tipo</div>
                <div className="mt-1 font-mono text-xs font-semibold">{selectedResponse.kind}</div>
              </div>
              <div className="rounded-lg border border-border bg-surface-1 p-2.5">
                <div className="text-[11px] uppercase tracking-wider text-muted">Latência</div>
                <div className="mt-1 font-mono text-xs font-semibold tabular-nums">
                  {ms(selectedResponse.latencyMs)}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-surface-1 p-2.5">
                <div className="text-[11px] uppercase tracking-wider text-muted">Custo</div>
                <div className="mt-1 font-mono text-xs font-semibold tabular-nums">
                  {usd(selectedResponse.costUsd)}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-surface-1 p-2.5">
                <div className="text-[11px] uppercase tracking-wider text-muted">Quando</div>
                <div className="mt-1 font-mono text-xs font-semibold">{when(selectedResponse.createdAt)}</div>
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-xs font-medium uppercase tracking-widest text-muted">
                Pergunta completa
              </div>
              <div className="max-h-72 overflow-y-auto rounded-xl border border-border bg-surface-1 p-4 whitespace-pre-wrap text-sm leading-relaxed text-text [overflow-wrap:anywhere]">
                {selectedResponse.question}
              </div>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
