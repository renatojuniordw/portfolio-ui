import { getPostSummaries } from "@/lib/blog";
import { buildLlmsTxt } from "@/lib/llms";

// Mesma janela do cache do hub: post novo entra aqui sem deploy.
export const revalidate = 300;

export async function GET() {
  return new Response(buildLlmsTxt(await getPostSummaries()), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
