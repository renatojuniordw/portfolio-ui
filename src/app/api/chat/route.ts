import { CHAT_LIMITS } from "@/lib/hub/types";
import { HubError, hubRequest } from "@/lib/hub/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function fail(status: number, code: string, message: string) {
  return Response.json({ success: false, error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });
}

function validate(raw: unknown): { message: string; history: { role: string; content: string }[]; postSlug?: string } | null {
  if (!raw || typeof raw !== "object") return null;
  const { message, history = [], postSlug } = raw as { message?: unknown; history?: unknown; postSlug?: unknown };
  if (typeof message !== "string" || !message.trim() || message.length > CHAT_LIMITS.message) return null;
  if (postSlug !== undefined && (typeof postSlug !== "string" || postSlug.length > 200)) return null;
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
  return { message: message.trim(), history: clean, postSlug };
}

export async function POST(req: Request) {
  const body = validate(await req.json().catch(() => null));
  if (!body) return fail(400, "VALIDATION_ERROR", "Pergunta inválida.");

  // O rate limit do hub é por IP: repassa o do visitante (o hub precisa de TRUST_PROXY).
  const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "text/event-stream" };
  const ip =
    req.headers.get("x-real-ip") ??
    req.headers.get("x-forwarded-for")?.split(",").pop()?.trim();
  if (ip) headers["X-Forwarded-For"] = ip;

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
      return new Response(upstream.body, {
        status: upstream.status,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }
    return fail(
      upstream.status >= 500 ? 503 : upstream.status,
      "HUB_ERROR",
      "O chat está indisponível agora. Tente novamente mais tarde.",
    );
  }

  return new Response(upstream.body, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
      "X-Request-Id": upstream.headers.get("x-request-id") ?? "",
    },
  });
}
