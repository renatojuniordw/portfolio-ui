import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminBasePath, isTotpEnabled } from "@/lib/admin-auth";
import { hasAdminSession } from "@/lib/admin-session";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const generateMetadata = () => buildMetadata({ title: "Admin", path: "/admin/login", noIndex: true });

const ERRORS: Record<string, string> = {
  "1": "Credenciais inválidas.",
  limite: "Muitas tentativas. Aguarde alguns minutos antes de tentar novamente.",
};

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const basePath = getAdminBasePath();
  if (await hasAdminSession()) redirect(basePath);

  const { erro } = await searchParams;
  const error = erro ? ERRORS[erro] : undefined;

  return (
    <AdminLoginForm
      action={`${basePath}/session`}
      totpEnabled={isTotpEnabled()}
      error={error}
    />
  );
}
