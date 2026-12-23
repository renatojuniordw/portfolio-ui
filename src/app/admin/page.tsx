import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getAdminBasePath } from "@/lib/admin-auth";
import { getAdminSecurityPosture, requireAdminSession } from "@/lib/admin-session";
import { getHubHealth, getHubIdeas, getHubMetrics, getHubResponses } from "@/lib/hub/data";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const generateMetadata = () => buildMetadata({ title: "Admin", path: "/admin", noIndex: true });

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ hours?: string }> }) {
  await requireAdminSession(); // defesa em profundidade: o proxy já barra, mas não dependemos só dele
  const raw = Number((await searchParams).hours);
  const hours = Number.isInteger(raw) && raw >= 1 && raw <= 720 ? raw : 24;

  const [metrics, responses, ideas, health] = await Promise.all([
    getHubMetrics(hours),
    getHubResponses(50),
    getHubIdeas(50),
    getHubHealth(),
  ]);

  return (
    <AdminDashboard
      basePath={getAdminBasePath()}
      hours={hours}
      loadedAtIso={new Date().toISOString()}
      metrics={metrics}
      responses={responses}
      ideas={ideas}
      health={health}
      security={getAdminSecurityPosture()}
    />
  );
}
