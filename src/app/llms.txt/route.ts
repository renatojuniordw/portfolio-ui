import { getPostSummaries } from "@/lib/blog";
import { buildLlmsTxt } from "@/lib/llms";
import { getHubProfile } from "@/lib/hub/data";
import { getProjects } from "@/lib/projects";

// Mesma janela do cache do hub: post ou projeto novo entra aqui sem deploy.
export const revalidate = 300;

export async function GET() {
  const [posts, projects, profile] = await Promise.all([getPostSummaries(), getProjects(), getHubProfile()]);
  return new Response(buildLlmsTxt(posts, projects, profile?.summary), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
