import { HubError, hubJson } from "@/lib/hub/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function fail(status: number, code: string, message: string) {
  return Response.json({ success: false, error: { code, message } }, { status });
}

export async function POST(req: Request) {
  const raw = (await req.json().catch(() => null)) as { traceId?: unknown; rating?: unknown } | null;
  const { traceId, rating } = raw ?? {};
  if (typeof traceId !== "string" || traceId.length < 1 || traceId.length > 32 || (rating !== 1 && rating !== -1)) {
    return fail(400, "VALIDATION_ERROR", "Feedback inválido.");
  }

  try {
    const data = await hubJson<{ ok: boolean }>("/api/v1/chat/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ traceId, rating }),
      cache: "no-store",
    });
    return Response.json({ success: true, data });
  } catch (e) {
    const err = e instanceof HubError ? e : null;
    return fail(err?.status ?? 503, err?.code ?? "HUB_UNAVAILABLE", "Não foi possível registrar o feedback.");
  }
}
