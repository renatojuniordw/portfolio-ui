import { HubError, hubJson } from "@/lib/hub/client";
import { visitorHeaders } from "@/lib/hub/visitor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TRACE_ID_RE = /^[a-zA-Z0-9_-]{1,32}$/;
const NO_STORE = { "Cache-Control": "no-store" };

function fail(status: number, code: string, message: string) {
  return Response.json({ success: false, error: { code, message } }, { status, headers: NO_STORE });
}

export async function POST(req: Request) {
  const raw = (await req.json().catch(() => null)) as { traceId?: unknown; rating?: unknown } | null;
  const { traceId, rating } = raw ?? {};
  if (typeof traceId !== "string" || !TRACE_ID_RE.test(traceId) || (rating !== 1 && rating !== -1)) {
    return fail(400, "VALIDATION_ERROR", "Feedback inválido.");
  }

  try {
    const data = await hubJson<{ ok: boolean }>("/api/v1/chat/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...visitorHeaders(req) },
      body: JSON.stringify({ traceId, rating }),
      signal: req.signal,
      cache: "no-store",
    });
    return Response.json({ success: true, data }, { headers: NO_STORE });
  } catch (e) {
    const err = e instanceof HubError ? e : null;
    return fail(err?.status ?? 503, err?.code ?? "HUB_UNAVAILABLE", "Não foi possível registrar o feedback.");
  }
}
