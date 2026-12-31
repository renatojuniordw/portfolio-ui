import { CHAT_LIMITS } from "@/lib/hub/types";
import { HubError, hubRequest } from "@/lib/hub/client";
import { visitorHeaders } from "@/lib/hub/visitor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function fail(status: number, code: string, message: string) {
  return Response.json({ success: false, error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });
}

function validate(raw: unknown): { message: string; history: { role: string; content: string }[]; page?: string } | null {
  if (!raw || typeof raw !== "object") return null;
  const { message, history = [], page } = raw as { message?: unknown; history?: unknown; page?: unknown };
  if (typeof message !== "string" || !message.trim() || message.length > CHAT_LIMITS.message) return null;
  if (page !== undefined && (typeof page !== "string" || page.length > 200)) return null;
  if (!Array.isArray(history) || history.length > CHAT_LIMITS.historyItems) return null;
  const clean = [];
  for (const turn of history) {
    const t = turn as { role?: unknown; content?: unknown };
    if (
      (t?.role !== "user" && t?.role !== "assistant") ||
      typeof t.content !== "string" ||
      t.content.length > CHAT_LIMITS.historyContent
    ) {
      return null;
    }
    clean.push({ role: t.role, content: t.content });
  }
  return { message: message.trim(), history: clean, page };
}

const MAX_BODY_BYTES = 32_768;

export async function POST(req: Request) {
  const contentLength = Number(req.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return fail(413, "PAYLOAD_TOO_LARGE", "Pergunta muito grande.");
  }
  const body = validate(await req.json().catch(() => null));
  if (!body) return fail(400, "VALIDATION_ERROR", "Pergunta inválida.");

  // O rate limit do hub é por IP: repassa o do visitante (o hub precisa de TRUST_PROXY).
  const headers = { "Content-Type": "application/json", Accept: "text/event-stream", ...visitorHeaders(req) };

  let upstream: Response;
  try {
    upstream = await hubRequest("/api/v1/chat", {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: req.signal,
      cache: "no-store",
    });
  } catch (e) {
    const err = e instanceof HubError ? e : null;
    return fail(503, err?.code ?? "HUB_UNAVAILABLE", "O chat está indisponível agora. Tente novamente mais tarde.");
  }

  if (!upstream.ok) {
    const contentType = upstream.headers.get("content-type") ?? "";
    if (contentType.includes("application/json") && upstream.status < 500) {
      const retryAfter = upstream.headers.get("retry-after");
      // Repassa só code/message (strings curtas); o resto do corpo do hub não sai daqui.
      const err = ((await upstream.json().catch(() => null)) as { error?: { code?: unknown; message?: unknown } } | null)?.error;
      const code = typeof err?.code === "string" ? err.code.slice(0, 64) : "HUB_ERROR";
      const message = typeof err?.message === "string" ? err.message.slice(0, 200) : "Não foi possível responder agora.";
      return new Response(JSON.stringify({ success: false, error: { code, message } }), {
        status: upstream.status,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
          ...(retryAfter ? { "Retry-After": retryAfter } : {}),
        },
      });
    }
    return fail(
      upstream.status >= 500 ? 503 : upstream.status,
      "HUB_ERROR",
      "O chat está indisponível agora. Tente novamente mais tarde.",
    );
  }

  const requestId = upstream.headers.get("x-request-id")?.trim();
  return new Response(upstream.body, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
      ...(requestId ? { "X-Request-Id": requestId } : {}),
    },
  });
}
