import { HubError, hubJson } from "@/lib/hub/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TEXT_MIN = 10;
const TEXT_MAX = 500;

function fail(status: number, code: string, message: string) {
  return Response.json({ success: false, error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const raw = (await req.json().catch(() => null)) as { text?: unknown } | null;
  const text = typeof raw?.text === "string" ? raw.text.trim() : "";
  if (text.length < TEXT_MIN || text.length > TEXT_MAX) {
    return fail(400, "VALIDATION_ERROR", `Descreva a ideia em ${TEXT_MIN} a ${TEXT_MAX} caracteres.`);
  }

  // O limite do hub é por IP: repassa o do visitante.
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",").pop()?.trim();
  if (ip) headers["X-Forwarded-For"] = ip;

  try {
    const data = await hubJson<{ received: boolean; duplicate: boolean }>("/api/v1/ideas", {
      method: "POST",
      headers,
      body: JSON.stringify({ text }),
      cache: "no-store",
    });
    return Response.json({ success: true, data }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    const err = e instanceof HubError ? e : null;
    // 400 (PII) e 429 (limite) trazem mensagem própria e segura do hub; o resto fica genérico.
    const safe = err && (err.status === 400 || err.status === 429);
    return fail(err?.status ?? 503, err?.code ?? "HUB_UNAVAILABLE", safe ? err.message : "Não foi possível enviar agora.");
  }
}
