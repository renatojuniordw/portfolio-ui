import { hubRequest } from "@/lib/hub/client";
import { visitorHeaders } from "@/lib/hub/visitor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Currículo gerado pelo hub a partir do mesmo perfil que o site exibe. */
export async function GET(req: Request) {
  try {
    const res = await hubRequest("/api/v1/profile/cv.pdf", { headers: visitorHeaders(req), cache: "no-store" });
    if (res.ok) {
      return new Response(res.body, {
        headers: { "Content-Type": "application/pdf", "Cache-Control": "no-store" },
      });
    }
  } catch {
    // hub fora do ar: mesmo 503 abaixo
  }
  return new Response("Currículo indisponível agora. Tente novamente mais tarde.", {
    status: 503,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
