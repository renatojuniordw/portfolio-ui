import { getHubProfile } from "@/lib/hub/data";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/** Resumo para o `cat sobre.md` do terminal (o navegador não fala com o hub). */
export async function GET() {
  try {
    const summary = (await getHubProfile())?.summary;
    return summary
      ? Response.json({ summary }, { headers: NO_STORE })
      : Response.json({}, { status: 503, headers: NO_STORE });
  } catch {
    return Response.json({}, { status: 503, headers: NO_STORE });
  }
}
