export const dynamic = "force-dynamic";

/** Endpoint leve para healthcheck do container (evita bater na SSR da home a cada 30s). */
export function GET() {
  return Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
}
