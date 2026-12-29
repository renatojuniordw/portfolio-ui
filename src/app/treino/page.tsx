import { buildMetadata } from "@/lib/seo";
import { TreinoClient } from "./TreinoClient";

// Página pessoal: sem link no site, fora do sitemap e do robots.txt (listar lá anunciaria a URL).
// Manifest próprio: sem ele, o atalho na tela de início abriria a home (start_url do site).
export const generateMetadata = () => ({
  ...buildMetadata({ title: "Meu treino", description: "Rotina semanal.", path: "/treino", noIndex: true }),
  manifest: "/treino/manifest.webmanifest",
  appleWebApp: { title: "Treino" },
});

export default function TreinoPage() {
  return <TreinoClient />;
}
