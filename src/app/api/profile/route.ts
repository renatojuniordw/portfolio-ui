import { getHubProfile } from "@/lib/hub/data";

export const dynamic = "force-dynamic";

/** Resumo para o `cat sobre.md` do terminal (o navegador não fala com o hub). */
export async function GET() {
  const summary = (await getHubProfile())?.summary;
  return summary ? Response.json({ summary }) : Response.json({}, { status: 503 });
}
