// Uso exclusivo no servidor (Route Handlers e Server Components): HUB_API_URL não é pública.
const DEFAULT_TIMEOUT_MS = 15_000;

export class HubError extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "HubError";
  }
}

function baseUrl(): string | null {
  return process.env.HUB_API_URL?.trim().replace(/\/+$/, "") || null;
}

export function isHubConfigured(): boolean {
  return baseUrl() !== null;
}

type HubInit = RequestInit & { timeoutMs?: number; next?: { revalidate?: number } };

/** Abre a requisição. `hold`: mantém o timeout armado até o corpo ser lido (quem chama deve usar `stop`). */
async function open(path: string, init: HubInit, hold: boolean) {
  const base = baseUrl();
  if (!base) throw new HubError("HUB_NOT_CONFIGURED", 503, "Hub não configurado.");

  const { timeoutMs, signal, ...rest } = init;
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), (timeoutMs ?? (Number(process.env.HUB_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS)));
  const stop = () => clearTimeout(timer);

  try {
    const res = await fetch(`${base}${path}`, { ...rest, signal: signal ? AbortSignal.any([signal, ac.signal]) : ac.signal });
    if (!hold) stop();
    return { res, stop };
  } catch {
    stop();
    throw new HubError("HUB_UNAVAILABLE", 503, "Hub indisponível.");
  }
}

/**
 * Chamada crua ao hub. O timeout vale até os headers chegarem; o corpo
 * só é cortado se `signal` abortar (ex.: visitante fechou a aba).
 */
export async function hubRequest(path: string, init: HubInit = {}): Promise<Response> {
  return (await open(path, init, false)).res;
}

/** Chamada que desembrulha `{ success, data }` e normaliza erros em HubError. */
export async function hubJson<T>(path: string, init: HubInit = {}): Promise<T> {
  // O timeout cobre headers e corpo: um hub que trava no meio da resposta não prende a página.
  const { res, stop } = await open(path, init, true);
  const body = (await res.json().catch(() => null).finally(stop)) as
    | { success: true; data: T }
    | { success: false; error?: { code?: string; message?: string } }
    | null;

  if (!res.ok || !body || body.success !== true) {
    const err = body && body.success === false ? body.error : undefined;
    const status = !res.ok && res.status >= 400 ? res.status : 502;
    throw new HubError(err?.code ?? "HUB_ERROR", status, err?.message ?? "Erro no hub.");
  }
  return body.data;
}
